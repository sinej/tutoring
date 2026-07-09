import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useProblems } from '@/store/problems'
import { useWorksheets } from '@/store/worksheets'

export default function WorksheetPrintPage() {
  const { id } = useParams<{ id: string }>()
  const { worksheets } = useWorksheets()
  const { problems } = useProblems()
  const [showAnswers, setShowAnswers] = useState(false)

  const worksheet = worksheets.find((w) => w.id === Number(id))

  if (!worksheet) {
    return (
      <div className="mt-10 text-center">
        <p className="text-gray-500">학습지를 찾을 수 없습니다.</p>
        <Link
          to="/worksheets"
          className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:underline"
        >
          학습지 목록으로 돌아가기
        </Link>
      </div>
    )
  }

  const worksheetProblems = worksheet.problemIds
    .map((pid) => problems.find((p) => p.id === pid))
    .filter((p) => p !== undefined)

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-3xl px-8 py-6 print:max-w-none print:px-0 print:py-0">
        <div className="mb-8 flex items-center justify-between print:hidden">
          <Link
            to={`/worksheets/${worksheet.id}`}
            className="text-sm text-gray-400 hover:text-gray-600"
          >
            ← 학습지로 돌아가기
          </Link>
          <div className="flex items-center gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={showAnswers}
                onChange={(e) => setShowAnswers(e.target.checked)}
                className="h-4 w-4 accent-indigo-600"
              />
              정답지 포함
            </label>
            <button
              onClick={() => window.print()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              인쇄 / PDF 저장
            </button>
          </div>
        </div>

        <header className="border-b-2 border-gray-900 pb-4">
          <h1 className="text-2xl font-bold">{worksheet.title}</h1>
          <div className="mt-4 flex gap-10 text-sm text-gray-600">
            <span>이름: ______________</span>
            <span>날짜: ______________</span>
            <span>점수: ________ / {worksheetProblems.length}</span>
          </div>
        </header>

        <main className="mt-6">
          {worksheetProblems.map((p, i) => (
            <div
              key={p.id}
              className="border-b border-gray-200 py-5 last:border-0"
              style={{ breakInside: 'avoid' }}
            >
              <div className="flex gap-3">
                <span className="font-bold">{i + 1}.</span>
                <div className="min-w-0 flex-1">
                  <p className="leading-relaxed whitespace-pre-wrap">
                    {p.content}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    [{p.unit} · {p.difficulty}]
                  </p>
                  <div className="mt-16" />
                </div>
              </div>
            </div>
          ))}
        </main>

        {showAnswers && (
          <section
            className="mt-8 border-t-2 border-gray-900 pt-4"
            style={{ breakBefore: 'page' }}
          >
            <h2 className="text-lg font-bold">정답지 — {worksheet.title}</h2>
            <ol className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
              {worksheetProblems.map((p, i) => (
                <li key={p.id} className="flex gap-2">
                  <span className="font-bold">{i + 1}.</span>
                  <span>{p.answer}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </div>
  )
}
