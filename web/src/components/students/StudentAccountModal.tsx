import { useEffect, useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ApiError, type Student } from '@tutoring/shared'
import { api } from '@/lib/api'

interface Props {
  open: boolean
  student: Student
  onClose: () => void
}

export default function StudentAccountModal({ open, student, onClose }: Props) {
  const queryClient = useQueryClient()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open) {
      setUsername(student.username ?? '')
      setPassword('')
      setError(null)
    }
  }, [open, student])

  if (!open) return null

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await api.students.issueAccount(student.id, { username, password })
      await queryClient.invalidateQueries({ queryKey: ['students'] })
      onClose()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : '요청에 실패했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold">
          {student.username ? '앱 계정 재설정' : '앱 계정 발급'}
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {student.name} 학생이 학생용 앱에 로그인할 계정입니다.
        </p>
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">아이디</span>
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              pattern="[a-z0-9_-]{4,20}"
              title="영문 소문자/숫자 4~20자"
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="영문 소문자/숫자 4~20자"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">비밀번호</span>
            <input
              required
              type="text"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="8자 이상 (학생에게 전달하세요)"
            />
          </label>
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:bg-gray-300"
            >
              {student.username ? '재설정' : '발급'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
