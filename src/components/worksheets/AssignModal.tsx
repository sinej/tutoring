import { useEffect, useState } from 'react'
import { useStudents } from '@/store/students'
import { useWorksheets } from '@/store/worksheets'
import type { Worksheet } from '@/types'

interface Props {
  open: boolean
  worksheet: Worksheet
  onClose: () => void
}

export default function AssignModal({ open, worksheet, onClose }: Props) {
  const { students } = useStudents()
  const { assignments, assignWorksheet } = useWorksheets()
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const alreadyAssigned = new Set(
    assignments
      .filter((a) => a.worksheetId === worksheet.id)
      .map((a) => a.studentId),
  )

  useEffect(() => {
    if (open) setSelected(new Set())
  }, [open])

  if (!open) return null

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  function handleAssign() {
    if (selected.size === 0) return
    assignWorksheet(worksheet.id, [...selected])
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
        <h3 className="text-lg font-bold">학습지 출제</h3>
        <p className="mt-1 text-sm text-gray-500">
          "{worksheet.title}"를 출제할 학생을 선택하세요.
        </p>
        {students.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-400">
            등록된 학생이 없습니다.
          </div>
        ) : (
          <div className="mt-4 flex max-h-72 flex-col gap-1 overflow-y-auto">
            {students.map((s) => {
              const assigned = alreadyAssigned.has(s.id)
              return (
                <label
                  key={s.id}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
                    assigned
                      ? 'cursor-default text-gray-400'
                      : 'cursor-pointer hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={assigned}
                    checked={assigned || selected.has(s.id)}
                    onChange={() => toggle(s.id)}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  <span className="font-medium">{s.name}</span>
                  <span className="text-xs text-gray-400">{s.grade}</span>
                  {assigned && (
                    <span className="ml-auto text-xs text-gray-400">
                      출제됨
                    </span>
                  )}
                </label>
              )
            })}
          </div>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
          >
            취소
          </button>
          <button
            onClick={handleAssign}
            disabled={selected.size === 0}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {selected.size > 0 ? `${selected.size}명에게 출제` : '출제'}
          </button>
        </div>
      </div>
    </div>
  )
}
