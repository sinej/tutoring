import { Link, useNavigate } from 'react-router-dom'
import { useWorksheets } from '@/store/worksheets'
import type { Worksheet } from '@/types'

export default function WorksheetsPage() {
  const { worksheets, assignments, removeWorksheet } = useWorksheets()
  const navigate = useNavigate()

  function assignedCount(worksheetId: string) {
    return assignments.filter((a) => a.worksheetId === worksheetId).length
  }

  function handleRemove(e: React.MouseEvent, worksheet: Worksheet) {
    e.stopPropagation()
    if (
      window.confirm(
        `"${worksheet.title}" 학습지를 삭제할까요? 출제 기록도 함께 삭제됩니다.`,
      )
    ) {
      removeWorksheet(worksheet.id)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">학습지</h2>
          <p className="mt-1 text-sm text-gray-500">
            전체 {worksheets.length}개
          </p>
        </div>
        <Link
          to="/worksheets/new"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + 학습지 만들기
        </Link>
      </div>

      {worksheets.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center text-gray-400">
          아직 학습지가 없습니다. 문제은행에서 문제를 골라 첫 학습지를
          만들어보세요.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {worksheets.map((w) => (
            <div
              key={w.id}
              onClick={() => navigate(`/worksheets/${w.id}`)}
              className="cursor-pointer rounded-xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold">{w.title}</h3>
                <button
                  onClick={(e) => handleRemove(e, w)}
                  className="shrink-0 rounded px-2 py-1 text-xs text-red-400 hover:bg-red-50 hover:text-red-600"
                >
                  삭제
                </button>
              </div>
              <div className="mt-3 flex items-center gap-3 text-sm text-gray-500">
                <span>{w.problemIds.length}문제</span>
                <span>·</span>
                <span>{assignedCount(w.id)}명에게 출제</span>
              </div>
              <p className="mt-2 text-xs text-gray-400">
                {new Date(w.createdAt).toLocaleDateString('ko-KR')} 생성
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
