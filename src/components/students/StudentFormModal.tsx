import { useEffect, useState, type FormEvent } from 'react'
import { GRADES, type Grade, type Student, type StudentInput } from '@/types'

interface Props {
  open: boolean
  student?: Student
  onSubmit: (input: StudentInput) => void
  onClose: () => void
}

const emptyForm: StudentInput = {
  name: '',
  grade: '중1',
  school: '',
  phone: '',
  memo: '',
}

export default function StudentFormModal({
  open,
  student,
  onSubmit,
  onClose,
}: Props) {
  const [form, setForm] = useState<StudentInput>(emptyForm)

  useEffect(() => {
    if (open) {
      setForm(
        student
          ? {
              name: student.name,
              grade: student.grade,
              school: student.school ?? '',
              phone: student.phone ?? '',
              memo: student.memo ?? '',
            }
          : emptyForm,
      )
    }
  }, [open, student])

  if (!open) return null

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return
    onSubmit({ ...form, name: form.name.trim() })
    onClose()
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
          {student ? '학생 정보 수정' : '학생 등록'}
        </h3>
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">
              이름 <span className="text-red-500">*</span>
            </span>
            <input
              autoFocus
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="홍길동"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">
              학년 <span className="text-red-500">*</span>
            </span>
            <select
              value={form.grade}
              onChange={(e) =>
                setForm({ ...form, grade: e.target.value as Grade })
              }
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 outline-none focus:border-indigo-500"
            >
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">학교</span>
            <input
              value={form.school}
              onChange={(e) => setForm({ ...form, school: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="OO중학교"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">연락처</span>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="010-0000-0000"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">메모</span>
            <textarea
              value={form.memo}
              onChange={(e) => setForm({ ...form, memo: e.target.value })}
              rows={2}
              className="resize-none rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
            />
          </label>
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
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              {student ? '저장' : '등록'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
