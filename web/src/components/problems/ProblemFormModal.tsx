import { useEffect, useState, type FormEvent } from 'react'
import {
  DIFFICULTIES,
  GRADES,
  type Difficulty,
  type Grade,
  type Problem,
  type ProblemInput,
} from '@/types'

interface Props {
  open: boolean
  problem?: Problem
  onSubmit: (input: ProblemInput) => void
  onClose: () => void
}

const emptyForm: ProblemInput = {
  grade: '중1',
  unit: '',
  difficulty: '중',
  content: '',
  answer: '',
}

export default function ProblemFormModal({
  open,
  problem,
  onSubmit,
  onClose,
}: Props) {
  const [form, setForm] = useState<ProblemInput>(emptyForm)

  useEffect(() => {
    if (open) {
      setForm(
        problem
          ? {
              grade: problem.grade,
              unit: problem.unit,
              difficulty: problem.difficulty,
              content: problem.content,
              answer: problem.answer,
            }
          : emptyForm,
      )
    }
  }, [open, problem])

  if (!open) return null

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.unit.trim() || !form.content.trim() || !form.answer.trim()) return
    onSubmit({
      ...form,
      unit: form.unit.trim(),
      content: form.content.trim(),
      answer: form.answer.trim(),
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold">
          {problem ? '문제 수정' : '문제 등록'}
        </h3>
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium">학년</span>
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
              <span className="font-medium">난이도</span>
              <select
                value={form.difficulty}
                onChange={(e) =>
                  setForm({ ...form, difficulty: e.target.value as Difficulty })
                }
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 outline-none focus:border-indigo-500"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">
              단원 <span className="text-red-500">*</span>
            </span>
            <input
              required
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="일차방정식"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">
              문제 <span className="text-red-500">*</span>
            </span>
            <textarea
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              rows={4}
              className="resize-none rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="문제 내용을 입력하세요"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">
              정답 <span className="text-red-500">*</span>
            </span>
            <input
              required
              value={form.answer}
              onChange={(e) => setForm({ ...form, answer: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="정답"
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
              {problem ? '저장' : '등록'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
