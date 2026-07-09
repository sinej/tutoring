import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import StudentAccountModal from '@/components/students/StudentAccountModal'
import StudentFormModal from '@/components/students/StudentFormModal'
import { useProblems } from '@/store/problems'
import { useStudents } from '@/store/students'
import { useWorksheets } from '@/store/worksheets'
import type { StudentInput } from '@/types'

export default function StudentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { students, updateStudent, removeStudent } = useStudents()
  const { worksheets, assignments } = useWorksheets()
  const { problems } = useProblems()
  const [modalOpen, setModalOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)

  const studentId = Number(id)
  const student = students.find((s) => s.id === studentId)

  const assignedWorksheets = assignments
    .filter((a) => a.studentId === studentId)
    .map((a) => ({
      assignment: a,
      worksheet: worksheets.find((w) => w.id === a.worksheetId),
    }))
    .filter(({ worksheet }) => worksheet !== undefined)

  // 채점된 결과를 단원별로 집계해 정답률을 계산한다.
  const unitStats = (() => {
    const map = new Map<string, { correct: number; total: number }>()
    for (const { assignment } of assignedWorksheets) {
      for (const [pid, correct] of Object.entries(assignment.results)) {
        const problem = problems.find((p) => p.id === Number(pid))
        if (!problem) continue
        const stat = map.get(problem.unit) ?? { correct: 0, total: 0 }
        stat.total += 1
        if (correct) stat.correct += 1
        map.set(problem.unit, stat)
      }
    }
    return [...map.entries()]
      .map(([unit, { correct, total }]) => ({
        unit,
        correct,
        total,
        rate: Math.round((correct / total) * 100),
      }))
      .sort((a, b) => a.rate - b.rate)
  })()

  if (!student) {
    return (
      <div className="mt-10 text-center">
        <p className="text-gray-500">학생을 찾을 수 없습니다.</p>
        <Link
          to="/students"
          className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:underline"
        >
          학생 목록으로 돌아가기
        </Link>
      </div>
    )
  }

  function handleSubmit(input: StudentInput) {
    updateStudent(student!.id, input)
  }

  function handleRemove() {
    if (window.confirm(`${student!.name} 학생을 삭제할까요?`)) {
      removeStudent(student!.id)
      navigate('/students')
    }
  }

  return (
    <div>
      <Link
        to="/students"
        className="text-sm text-gray-400 hover:text-gray-600"
      >
        ← 학생 목록
      </Link>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold">{student.name}</h2>
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-sm font-medium text-indigo-700">
            {student.grade}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setModalOpen(true)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            정보 수정
          </button>
          <button
            onClick={handleRemove}
            className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50"
          >
            삭제
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-semibold">기본 정보</h3>
          <dl className="mt-4 flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">학교</dt>
              <dd>{student.school || '-'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">연락처</dt>
              <dd>{student.phone || '-'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">등록일</dt>
              <dd>{new Date(student.createdAt).toLocaleDateString('ko-KR')}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-gray-500">앱 계정</dt>
              <dd className="flex items-center gap-2">
                {student.username ? (
                  <span className="font-mono text-xs">{student.username}</span>
                ) : (
                  <span className="text-gray-400">미발급</span>
                )}
                <button
                  onClick={() => setAccountOpen(true)}
                  className="rounded border border-gray-300 px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-50"
                >
                  {student.username ? '재설정' : '발급'}
                </button>
              </dd>
            </div>
          </dl>
          {student.memo && (
            <div className="mt-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
              {student.memo}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6 lg:col-span-2">
          <h3 className="font-semibold">출제된 학습지</h3>
          {assignedWorksheets.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-400">
              아직 출제된 학습지가 없습니다.{' '}
              <Link
                to="/worksheets"
                className="text-indigo-600 hover:underline"
              >
                학습지
              </Link>
              에서 출제할 수 있습니다.
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-2">
              {assignedWorksheets.map(({ assignment, worksheet }) => {
                const correctCount = Object.values(
                  assignment.results,
                ).filter(Boolean).length
                return (
                  <div
                    key={assignment.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 px-4 py-3 text-sm"
                  >
                    <Link
                      to={`/worksheets/${worksheet!.id}`}
                      className="min-w-0 font-medium hover:text-indigo-600"
                    >
                      {worksheet!.title}
                    </Link>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-xs text-gray-400">
                        {worksheet!.problemIds.length}문제 ·{' '}
                        {new Date(assignment.assignedAt).toLocaleDateString(
                          'ko-KR',
                        )}{' '}
                        출제
                      </span>
                      {assignment.gradedAt ? (
                        <Link
                          to={`/assignments/${assignment.id}/grade`}
                          className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700 hover:bg-green-100"
                        >
                          {correctCount}/{worksheet!.problemIds.length}
                        </Link>
                      ) : (
                        <Link
                          to={`/assignments/${assignment.id}/grade`}
                          className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 hover:bg-amber-100"
                        >
                          채점하기
                        </Link>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6 lg:col-span-3">
          <h3 className="font-semibold">학습 이력</h3>
          {unitStats.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-400">
              채점 결과가 쌓이면 단원별 정답률이 표시됩니다.
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-3">
              {unitStats.map(({ unit, correct, total, rate }) => (
                <div key={unit} className="flex items-center gap-4 text-sm">
                  <span className="w-40 shrink-0 truncate font-medium">
                    {unit}
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full ${
                        rate < 50
                          ? 'bg-red-400'
                          : rate < 80
                            ? 'bg-amber-400'
                            : 'bg-green-500'
                      }`}
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                  <span className="w-24 shrink-0 text-right text-xs text-gray-500">
                    {correct}/{total} ({rate}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <StudentFormModal
        open={modalOpen}
        student={student}
        onSubmit={handleSubmit}
        onClose={() => setModalOpen(false)}
      />
      <StudentAccountModal
        open={accountOpen}
        student={student}
        onClose={() => setAccountOpen(false)}
      />
    </div>
  )
}
