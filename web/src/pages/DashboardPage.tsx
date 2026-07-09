import { Link } from 'react-router-dom'
import { useProblems } from '@/store/problems'
import { useStudents } from '@/store/students'
import { useWorksheets } from '@/store/worksheets'

export default function DashboardPage() {
  const { students } = useStudents()
  const { problems } = useProblems()
  const { worksheets, assignments } = useWorksheets()

  const ungraded = assignments.filter((a) => !a.gradedAt)
  const graded = assignments
    .filter((a) => a.gradedAt)
    .sort((a, b) => (b.gradedAt! < a.gradedAt! ? -1 : 1))

  const stats = [
    { label: '학생', value: students.length, to: '/students' },
    { label: '문제', value: problems.length, to: '/problems' },
    { label: '학습지', value: worksheets.length, to: '/worksheets' },
    { label: '채점 대기', value: ungraded.length, to: null },
  ]

  function studentName(studentId: string) {
    return students.find((s) => s.id === studentId)?.name ?? '삭제된 학생'
  }

  function worksheetOf(worksheetId: string) {
    return worksheets.find((w) => w.id === worksheetId)
  }

  return (
    <div>
      <h2 className="text-2xl font-bold">대시보드</h2>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, to }) => {
          const card = (
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">{label}</p>
              <p className="mt-1 text-3xl font-bold">{value}</p>
            </div>
          )
          return to ? (
            <Link key={label} to={to} className="transition-shadow hover:shadow-md">
              {card}
            </Link>
          ) : (
            <div key={label}>{card}</div>
          )
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-semibold">채점 대기</h3>
          {ungraded.length === 0 ? (
            <p className="mt-4 text-sm text-gray-400">
              채점할 학습지가 없습니다.
            </p>
          ) : (
            <div className="mt-4 flex flex-col gap-2">
              {ungraded.slice(0, 5).map((a) => {
                const worksheet = worksheetOf(a.worksheetId)
                return (
                  <Link
                    key={a.id}
                    to={`/assignments/${a.id}/grade`}
                    className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3 text-sm transition-colors hover:bg-gray-50"
                  >
                    <span>
                      <span className="font-medium">
                        {studentName(a.studentId)}
                      </span>
                      <span className="text-gray-400"> · </span>
                      {worksheet?.title ?? '삭제된 학습지'}
                    </span>
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                      채점하기
                    </span>
                  </Link>
                )
              })}
              {ungraded.length > 5 && (
                <p className="text-xs text-gray-400">
                  외 {ungraded.length - 5}건
                </p>
              )}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-semibold">최근 채점</h3>
          {graded.length === 0 ? (
            <p className="mt-4 text-sm text-gray-400">
              아직 채점한 학습지가 없습니다.
            </p>
          ) : (
            <div className="mt-4 flex flex-col gap-2">
              {graded.slice(0, 5).map((a) => {
                const worksheet = worksheetOf(a.worksheetId)
                const total = worksheet?.problemIds.length ?? 0
                const correct = a.results
                  ? Object.values(a.results).filter((r) => r === 'correct')
                      .length
                  : 0
                const rate = total > 0 ? Math.round((correct / total) * 100) : 0
                return (
                  <Link
                    key={a.id}
                    to={`/assignments/${a.id}/grade`}
                    className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3 text-sm transition-colors hover:bg-gray-50"
                  >
                    <span>
                      <span className="font-medium">
                        {studentName(a.studentId)}
                      </span>
                      <span className="text-gray-400"> · </span>
                      {worksheet?.title ?? '삭제된 학습지'}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        rate < 50
                          ? 'bg-red-50 text-red-700'
                          : rate < 80
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-green-50 text-green-700'
                      }`}
                    >
                      {correct}/{total} ({rate}%)
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
