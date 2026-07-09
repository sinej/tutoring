import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import DifficultyBadge from '@/components/problems/DifficultyBadge'
import { useProblems } from '@/store/problems'
import { useStudents } from '@/store/students'
import { useWorksheets } from '@/store/worksheets'
import type { ProblemResult } from '@/types'

export default function GradeAssignmentPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { assignments, worksheets, gradeAssignment } = useWorksheets()
  const { students } = useStudents()
  const { problems } = useProblems()

  const assignment = assignments.find((a) => a.id === id)
  const [results, setResults] = useState<Record<string, ProblemResult>>(
    () => assignment?.results ?? {},
  )

  if (!assignment) {
    return (
      <div className="mt-10 text-center">
        <p className="text-gray-500">출제 기록을 찾을 수 없습니다.</p>
        <Link
          to="/worksheets"
          className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:underline"
        >
          학습지 목록으로 돌아가기
        </Link>
      </div>
    )
  }

  const worksheet = worksheets.find((w) => w.id === assignment.worksheetId)
  const student = students.find((s) => s.id === assignment.studentId)

  const worksheetProblems = (worksheet?.problemIds ?? [])
    .map((pid) => problems.find((p) => p.id === pid))
    .filter((p) => p !== undefined)

  const markedCount = worksheetProblems.filter((p) => results[p.id]).length
  const correctCount = worksheetProblems.filter(
    (p) => results[p.id] === 'correct',
  ).length
  const allMarked = markedCount === worksheetProblems.length

  function mark(problemId: string, result: ProblemResult) {
    setResults((prev) => ({ ...prev, [problemId]: result }))
  }

  function handleSave() {
    if (!allMarked) return
    gradeAssignment(assignment!.id, results)
    navigate(-1)
  }

  return (
    <div>
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-gray-400 hover:text-gray-600"
      >
        ← 돌아가기
      </button>

      <div className="mt-3 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">
            채점 — {worksheet?.title ?? '삭제된 학습지'}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {student ? (
              <>
                <Link
                  to={`/students/${student.id}`}
                  className="font-medium text-gray-700 hover:text-indigo-600"
                >
                  {student.name}
                </Link>{' '}
                · {student.grade}
              </>
            ) : (
              '삭제된 학생'
            )}
            {assignment.gradedAt && ' · 채점 완료 (수정 중)'}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            <span className="font-bold text-indigo-600">{correctCount}</span> /{' '}
            {worksheetProblems.length} 정답 · {markedCount}문제 채점됨
          </span>
          <button
            onClick={handleSave}
            disabled={!allMarked}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            채점 저장
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {worksheetProblems.map((p, i) => {
          const result = results[p.id]
          return (
            <div
              key={p.id}
              className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-gray-400">
                    {i + 1}.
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
              <div className="flex shrink-0 gap-2">
                <button
                  onClick={() => mark(p.id, 'correct')}
                  className={`h-10 w-10 rounded-full border text-lg font-bold transition-colors ${
                    result === 'correct'
                      ? 'border-green-500 bg-green-500 text-white'
                      : 'border-gray-300 text-gray-400 hover:border-green-400 hover:text-green-500'
                  }`}
                  aria-label="정답"
                >
                  O
                </button>
                <button
                  onClick={() => mark(p.id, 'wrong')}
                  className={`h-10 w-10 rounded-full border text-lg font-bold transition-colors ${
                    result === 'wrong'
                      ? 'border-red-500 bg-red-500 text-white'
                      : 'border-gray-300 text-gray-400 hover:border-red-400 hover:text-red-500'
                  }`}
                  aria-label="오답"
                >
                  X
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
