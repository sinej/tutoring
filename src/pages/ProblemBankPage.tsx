import { useMemo, useState } from 'react'
import DifficultyBadge from '@/components/problems/DifficultyBadge'
import ProblemFormModal from '@/components/problems/ProblemFormModal'
import { useProblems } from '@/store/problems'
import {
  DIFFICULTIES,
  GRADES,
  type Difficulty,
  type Grade,
  type Problem,
  type ProblemInput,
} from '@/types'

export default function ProblemBankPage() {
  const { problems, addProblem, updateProblem, removeProblem, loadSamples } =
    useProblems()
  const [gradeFilter, setGradeFilter] = useState<Grade | '전체'>('전체')
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | '전체'>(
    '전체',
  )
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Problem | undefined>(undefined)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return problems.filter((p) => {
      if (gradeFilter !== '전체' && p.grade !== gradeFilter) return false
      if (difficultyFilter !== '전체' && p.difficulty !== difficultyFilter)
        return false
      if (
        q &&
        !p.unit.toLowerCase().includes(q) &&
        !p.content.toLowerCase().includes(q)
      )
        return false
      return true
    })
  }, [problems, gradeFilter, difficultyFilter, query])

  function openCreate() {
    setEditing(undefined)
    setModalOpen(true)
  }

  function openEdit(problem: Problem) {
    setEditing(problem)
    setModalOpen(true)
  }

  function handleSubmit(input: ProblemInput) {
    if (editing) {
      updateProblem(editing.id, input)
    } else {
      addProblem(input)
    }
  }

  function handleRemove(problem: Problem) {
    if (window.confirm('이 문제를 삭제할까요?')) {
      removeProblem(problem.id)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">문제은행</h2>
          <p className="mt-1 text-sm text-gray-500">
            전체 {problems.length}문제
            {filtered.length !== problems.length &&
              ` · 필터 결과 ${filtered.length}문제`}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + 문제 등록
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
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
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="단원, 문제 내용으로 검색"
          className="w-64 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-gray-400">
            {problems.length === 0
              ? '등록된 문제가 없습니다.'
              : '조건에 맞는 문제가 없습니다.'}
          </p>
          {problems.length === 0 && (
            <button
              onClick={loadSamples}
              className="mt-4 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
            >
              샘플 문제 10개 불러오기
            </button>
          )}
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-gray-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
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
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => openEdit(p)}
                    className="rounded px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                  >
                    수정
                  </button>
                  <button
                    onClick={() => handleRemove(p)}
                    className="rounded px-2 py-1 text-xs text-red-400 hover:bg-red-50 hover:text-red-600"
                  >
                    삭제
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ProblemFormModal
        open={modalOpen}
        problem={editing}
        onSubmit={handleSubmit}
        onClose={() => setModalOpen(false)}
      />
    </div>
  )
}
