import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import DifficultyBadge from '@/components/problems/DifficultyBadge'
import AssignModal from '@/components/worksheets/AssignModal'
import { useProblems } from '@/store/problems'
import { useStudents } from '@/store/students'
import { useWorksheets } from '@/store/worksheets'

export default function WorksheetDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { worksheets, assignments, removeWorksheet, unassign } = useWorksheets()
  const { problems } = useProblems()
  const { students } = useStudents()
  const [assignOpen, setAssignOpen] = useState(false)

  const worksheet = worksheets.find((w) => w.id === id)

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

  const worksheetAssignments = assignments
    .filter((a) => a.worksheetId === worksheet.id)
    .map((a) => ({
      assignment: a,
      student: students.find((s) => s.id === a.studentId),
    }))

  function handleRemove() {
    if (
      window.confirm(
        `"${worksheet!.title}" 학습지를 삭제할까요? 출제 기록도 함께 삭제됩니다.`,
      )
    ) {
      removeWorksheet(worksheet!.id)
      navigate('/worksheets')
    }
  }

  return (
    <div>
      <Link to="/worksheets" className="text-sm text-gray-400 hover:text-gray-600">
        ← 학습지 목록
      </Link>

      <div className="mt-3 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{worksheet.title}</h2>
          <p className="mt-1 text-sm text-gray-500">
            {worksheetProblems.length}문제 ·{' '}
            {new Date(worksheet.createdAt).toLocaleDateString('ko-KR')} 생성
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setAssignOpen(true)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            학생에게 출제
          </button>
          <Link
            to={`/worksheets/${worksheet.id}/print`}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            인쇄 / PDF
          </Link>
          <button
            onClick={handleRemove}
            className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50"
          >
            삭제
          </button>
        </div>
      </div>

      <section className="mt-6">
        <h3 className="font-semibold">출제 현황</h3>
        {worksheetAssignments.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-400">
            아직 출제한 학생이 없습니다.
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {worksheetAssignments.map(({ assignment, student }) => {
              const correctCount = assignment.results
                ? Object.values(assignment.results).filter(
                    (r) => r === 'correct',
                  ).length
                : 0
              return (
              <div
                key={assignment.id}
                className="flex items-center gap-2 rounded-full border border-gray-200 bg-white py-1.5 pr-2 pl-3 text-sm"
              >
                {student ? (
                  <Link
                    to={`/students/${student.id}`}
                    className="font-medium hover:text-indigo-600"
                  >
                    {student.name}
                    <span className="ml-1 text-xs font-normal text-gray-400">
                      {student.grade}
                    </span>
                  </Link>
                ) : (
                  <span className="text-gray-400">삭제된 학생</span>
                )}
                {assignment.gradedAt ? (
                  <Link
                    to={`/assignments/${assignment.id}/grade`}
                    className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 hover:bg-green-100"
                  >
                    {correctCount}/{worksheet.problemIds.length}
                  </Link>
                ) : (
                  <Link
                    to={`/assignments/${assignment.id}/grade`}
                    className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 hover:bg-amber-100"
                  >
                    채점하기
                  </Link>
                )}
                <button
                  onClick={() => {
                    if (window.confirm('이 학생의 출제를 취소할까요?')) {
                      unassign(assignment.id)
                    }
                  }}
                  className="rounded-full px-1.5 text-gray-300 hover:bg-gray-100 hover:text-gray-500"
                >
                  ×
                </button>
              </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h3 className="font-semibold">문제 목록</h3>
        <div className="mt-3 flex flex-col gap-3">
          {worksheetProblems.map((p, i) => (
            <div
              key={p.id}
              className="rounded-xl border border-gray-200 bg-white p-4"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-gray-400">
                  {i + 1}.
                </span>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                  {p.grade}
                </span>
                <DifficultyBadge difficulty={p.difficulty} />
                <span className="text-xs text-gray-500">{p.unit}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap">
                {p.content}
              </p>
              <p className="mt-2 text-xs text-gray-400">
                정답: <span className="text-gray-600">{p.answer}</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      <AssignModal
        open={assignOpen}
        worksheet={worksheet}
        onClose={() => setAssignOpen(false)}
      />
    </div>
  )
}
