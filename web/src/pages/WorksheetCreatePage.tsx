import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DifficultyBadge from '@/components/problems/DifficultyBadge'
import { useProblems } from '@/store/problems'
import { useWorksheets } from '@/store/worksheets'
import {
  DIFFICULTIES,
  GRADES,
  type Difficulty,
  type Grade,
} from '@/types'

export default function WorksheetCreatePage() {
  const { problems } = useProblems()
  const { addWorksheet } = useWorksheets()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [gradeFilter, setGradeFilter] = useState<Grade | '전체'>('전체')
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | '전체'>(
    '전체',
  )
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [creating, setCreating] = useState(false)

  const filtered = useMemo(
    () =>
      problems.filter((p) => {
        if (gradeFilter !== '전체' && p.grade !== gradeFilter) return false
        if (difficultyFilter !== '전체' && p.difficulty !== difficultyFilter)
          return false
        return true
      }),
    [problems, gradeFilter, difficultyFilter],
  )

  function toggle(id: number) {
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

  async function handleCreate() {
    if (!title.trim() || selected.size === 0 || creating) return
    setCreating(true)
    try {
      const worksheet = await addWorksheet({
        title: title.trim(),
        problemIds: problems.filter((p) => selected.has(p.id)).map((p) => p.id),
      })
      navigate(`/worksheets/${worksheet.id}`)
    } finally {
      setCreating(false)
    }
  }

  const canCreate = title.trim().length > 0 && selected.size > 0 && !creating

  return (
    <div>
      <Link to="/worksheets" className="text-sm text-gray-400 hover:text-gray-600">
        ← 학습지 목록
      </Link>
      <div className="mt-3 flex items-center justify-between">
        <h2 className="text-2xl font-bold">학습지 만들기</h2>
        <button
          onClick={handleCreate}
          disabled={!canCreate}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {selected.size > 0
            ? `${selected.size}문제로 학습지 만들기`
            : '학습지 만들기'}
        </button>
      </div>

      <div className="mt-6">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="학습지 제목 (예: 중2 연립방정식 기본)"
          className="w-full max-w-xl rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <select
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value as Grade | '전체')}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
        >
          <option value="전체">학년 전체</option>
          {GRADES.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <select
          value={difficultyFilter}
          onChange={(e) =>
            setDifficultyFilter(e.target.value as Difficulty | '전체')
          }
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
        >
          <option value="전체">난이도 전체</option>
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <span className="text-sm text-gray-500">
          {selected.size}문제 선택됨
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center text-gray-400">
          {problems.length === 0 ? (
            <>
              문제은행이 비어 있습니다.{' '}
              <Link to="/problems" className="text-indigo-600 hover:underline">
                문제은행
              </Link>
              에서 먼저 문제를 등록하세요.
            </>
          ) : (
            '조건에 맞는 문제가 없습니다.'
          )}
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-2">
          {filtered.map((p) => {
            const checked = selected.has(p.id)
            return (
              <label
                key={p.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  checked
                    ? 'border-indigo-300 bg-indigo-50/50'
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(p.id)}
                  className="mt-1 h-4 w-4 accent-indigo-600"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                      {p.grade}
                    </span>
                    <DifficultyBadge difficulty={p.difficulty} />
                    <span className="text-xs text-gray-500">{p.unit}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap">
                    {p.content}
                  </p>
                </div>
              </label>
            )
          })}
        </div>
      )}
    </div>
  )
}
