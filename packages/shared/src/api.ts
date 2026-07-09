import type {
  Assignment,
  MyAssignmentDetail,
  MyAssignmentSummary,
  Problem,
  ProblemInput,
  Student,
  StudentInput,
  StudentSummary,
  StudentTokenResponse,
  Teacher,
  TokenResponse,
  Worksheet,
  WorksheetInput,
} from './types'

/** 플랫폼별 토큰 저장소 (웹: localStorage, RN: SecureStore 등). */
export interface TokenStorage {
  getAccessToken(): string | null
  getRefreshToken(): string | null
  setTokens(accessToken: string, refreshToken: string): void
  clear(): void
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export interface ApiConfig {
  baseUrl: string
  tokens: TokenStorage
  /** 리프레시까지 실패해 세션이 만료됐을 때 호출 (로그인 화면 이동 등). */
  onSessionExpired?: () => void
}

export function createApi(config: ApiConfig) {
  const { baseUrl, tokens, onSessionExpired } = config

  // 동시 401 발생 시 refresh 요청이 중복 나가지 않도록 공유한다.
  let refreshing: Promise<boolean> | null = null

  async function tryRefresh(): Promise<boolean> {
    refreshing ??= (async () => {
      const refreshToken = tokens.getRefreshToken()
      if (!refreshToken) return false
      try {
        const res = await fetch(`${baseUrl}/api/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        })
        if (!res.ok) return false
        const data = (await res.json()) as TokenResponse
        tokens.setTokens(data.accessToken, data.refreshToken)
        return true
      } catch {
        return false
      } finally {
        refreshing = null
      }
    })()
    return refreshing
  }

  async function request<T>(
    path: string,
    options: { method?: string; body?: unknown } = {},
    allowRetry = true,
  ): Promise<T> {
    const headers: Record<string, string> = {}
    if (options.body !== undefined) headers['Content-Type'] = 'application/json'
    const accessToken = tokens.getAccessToken()
    if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`

    const res = await fetch(`${baseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    })

    if (res.status === 401 && allowRetry && !path.startsWith('/api/auth/')) {
      if (await tryRefresh()) {
        return request<T>(path, options, false)
      }
      tokens.clear()
      onSessionExpired?.()
    }

    if (!res.ok) {
      let code = 'UNKNOWN'
      let message = `요청에 실패했습니다. (${res.status})`
      try {
        const body = (await res.json()) as { code?: string; message?: string }
        if (body.code) code = body.code
        if (body.message) message = body.message
      } catch {
        // 본문 없는 에러 응답
      }
      throw new ApiError(res.status, code, message)
    }

    if (res.status === 204) return undefined as T
    return (await res.json()) as T
  }

  return {
    auth: {
      async signup(input: { email: string; password: string; name: string }) {
        const data = await request<TokenResponse>('/api/auth/signup', {
          method: 'POST',
          body: input,
        })
        tokens.setTokens(data.accessToken, data.refreshToken)
        return data
      },
      async login(input: { email: string; password: string }) {
        const data = await request<TokenResponse>('/api/auth/login', {
          method: 'POST',
          body: input,
        })
        tokens.setTokens(data.accessToken, data.refreshToken)
        return data
      },
      me: () => request<Teacher>('/api/auth/me'),
      /** 학생용 앱 로그인. */
      async studentLogin(input: { username: string; password: string }) {
        const data = await request<StudentTokenResponse>('/api/auth/student-login', {
          method: 'POST',
          body: input,
        })
        tokens.setTokens(data.accessToken, data.refreshToken)
        return data
      },
      logout: () => tokens.clear(),
    },
    students: {
      list: () => request<Student[]>('/api/students'),
      create: (input: StudentInput) =>
        request<Student>('/api/students', { method: 'POST', body: input }),
      update: (id: number, input: StudentInput) =>
        request<Student>(`/api/students/${id}`, { method: 'PUT', body: input }),
      remove: (id: number) =>
        request<void>(`/api/students/${id}`, { method: 'DELETE' }),
      issueAccount: (id: number, input: { username: string; password: string }) =>
        request<Student>(`/api/students/${id}/account`, {
          method: 'POST',
          body: input,
        }),
    },
    problems: {
      list: () => request<Problem[]>('/api/problems'),
      create: (input: ProblemInput) =>
        request<Problem>('/api/problems', { method: 'POST', body: input }),
      update: (id: number, input: ProblemInput) =>
        request<Problem>(`/api/problems/${id}`, { method: 'PUT', body: input }),
      remove: (id: number) =>
        request<void>(`/api/problems/${id}`, { method: 'DELETE' }),
    },
    worksheets: {
      list: () => request<Worksheet[]>('/api/worksheets'),
      create: (input: WorksheetInput) =>
        request<Worksheet>('/api/worksheets', { method: 'POST', body: input }),
      remove: (id: number) =>
        request<void>(`/api/worksheets/${id}`, { method: 'DELETE' }),
      assign: (id: number, studentIds: number[]) =>
        request<Assignment[]>(`/api/worksheets/${id}/assignments`, {
          method: 'POST',
          body: { studentIds },
        }),
    },
    assignments: {
      list: () => request<Assignment[]>('/api/assignments'),
      remove: (id: number) =>
        request<void>(`/api/assignments/${id}`, { method: 'DELETE' }),
      grade: (id: number, results: Record<string, boolean>) =>
        request<Assignment>(`/api/assignments/${id}/grade`, {
          method: 'PUT',
          body: { results },
        }),
    },
    /** 학생용 앱 전용 엔드포인트 (role=student 토큰 필요). */
    studentPortal: {
      me: () => request<StudentSummary>('/api/student/me'),
      assignments: () => request<MyAssignmentSummary[]>('/api/student/assignments'),
      assignment: (id: number) =>
        request<MyAssignmentDetail>(`/api/student/assignments/${id}`),
      submit: (id: number, answers: Record<string, string>) =>
        request<MyAssignmentDetail>(`/api/student/assignments/${id}/submit`, {
          method: 'POST',
          body: { answers },
        }),
    },
  }
}

export type Api = ReturnType<typeof createApi>
