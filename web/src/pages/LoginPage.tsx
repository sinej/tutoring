import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ApiError } from '@tutoring/shared'
import { useAuth } from '@/store/auth'

export default function LoginPage() {
  const { teacher, login, signup } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (teacher) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      if (mode === 'login') {
        await login(email, password)
      } else {
        await signup(email, password, name)
      }
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : '요청에 실패했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-center text-3xl font-bold text-indigo-600">
          Tutoring
        </h1>
        <p className="mt-2 text-center text-sm text-gray-500">
          {mode === 'login'
            ? '선생님 계정으로 로그인하세요.'
            : '선생님 계정을 만들어 시작하세요.'}
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6"
        >
          {mode === 'signup' && (
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium">이름</span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
                placeholder="홍길동"
              />
            </label>
          )}
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">이메일</span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="teacher@example.com"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">비밀번호</span>
            <input
              required
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="8자 이상"
            />
          </label>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:bg-gray-300"
          >
            {mode === 'login' ? '로그인' : '회원가입'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          {mode === 'login' ? (
            <>
              계정이 없나요?{' '}
              <button
                onClick={() => setMode('signup')}
                className="font-medium text-indigo-600 hover:underline"
              >
                회원가입
              </button>
            </>
          ) : (
            <>
              이미 계정이 있나요?{' '}
              <button
                onClick={() => setMode('login')}
                className="font-medium text-indigo-600 hover:underline"
              >
                로그인
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  )
}
