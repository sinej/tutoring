// 서버 API 응답과 1:1로 일치하는 도메인 타입.
// 웹(선생님용)과 앱(학생용)이 공유한다.

export const GRADES = [
  '초1', '초2', '초3', '초4', '초5', '초6',
  '중1', '중2', '중3',
  '고1', '고2', '고3',
] as const

export type Grade = (typeof GRADES)[number]

export const DIFFICULTIES = ['하', '중하', '중', '상', '최상'] as const

export type Difficulty = (typeof DIFFICULTIES)[number]

export interface Teacher {
  id: number
  email: string
  name: string
}

export interface Student {
  id: number
  name: string
  grade: Grade
  school?: string | null
  phone?: string | null
  memo?: string | null
  /** 학생용 앱 로그인 아이디. 계정 발급 전에는 null. */
  username?: string | null
  createdAt: string
}

export interface StudentInput {
  name: string
  grade: Grade
  school?: string
  phone?: string
  memo?: string
}

export interface Problem {
  id: number
  grade: Grade
  unit: string
  difficulty: Difficulty
  content: string
  answer: string
  createdAt: string
}

export type ProblemInput = Omit<Problem, 'id' | 'createdAt'>

export interface Worksheet {
  id: number
  title: string
  problemIds: number[]
  createdAt: string
}

export interface WorksheetInput {
  title: string
  problemIds: number[]
}

export interface Assignment {
  id: number
  worksheetId: number
  studentId: number
  assignedAt: string
  gradedAt: string | null
  /** problemId -> 정답 여부. 채점 전에는 빈 객체. */
  results: Record<string, boolean>
  /** problemId -> 학생이 앱에서 제출한 답안 (수동 채점이면 없음). */
  answers: Record<string, string>
}

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  expiresIn: number
  teacher: Teacher
}

// ----- 학생용 앱 -----

export interface StudentSummary {
  id: number
  name: string
  grade: Grade
  username: string
}

export interface StudentTokenResponse {
  accessToken: string
  refreshToken: string
  expiresIn: number
  student: StudentSummary
}

export interface MyAssignmentSummary {
  id: number
  worksheetTitle: string
  problemCount: number
  assignedAt: string
  gradedAt: string | null
  correctCount: number | null
}

export interface MyProblemView {
  id: number
  unit: string
  difficulty: Difficulty
  content: string
  myAnswer: string | null
  correct: boolean | null
}

export interface MyAssignmentDetail {
  id: number
  worksheetTitle: string
  assignedAt: string
  gradedAt: string | null
  problems: MyProblemView[]
}
