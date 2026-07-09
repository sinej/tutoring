import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Problem, ProblemInput } from '@/types'
import { SAMPLE_PROBLEMS } from '@/data/sampleProblems'

// students 스토어와 같은 패턴: 백엔드 도입 전까지 localStorage 사용.
const STORAGE_KEY = 'tutoring.problems'

function loadProblems(): Problem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Problem[]) : []
  } catch {
    return []
  }
}

interface ProblemsContextValue {
  problems: Problem[]
  addProblem: (input: ProblemInput) => Problem
  updateProblem: (id: string, input: ProblemInput) => void
  removeProblem: (id: string) => void
  loadSamples: () => void
}

const ProblemsContext = createContext<ProblemsContextValue | null>(null)

export function ProblemsProvider({ children }: { children: ReactNode }) {
  const [problems, setProblems] = useState<Problem[]>(loadProblems)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(problems))
  }, [problems])

  const addProblem = useCallback((input: ProblemInput) => {
    const problem: Problem = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    setProblems((prev) => [...prev, problem])
    return problem
  }, [])

  const updateProblem = useCallback((id: string, input: ProblemInput) => {
    setProblems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...input } : p)),
    )
  }, [])

  const removeProblem = useCallback((id: string) => {
    setProblems((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const loadSamples = useCallback(() => {
    const now = new Date().toISOString()
    setProblems((prev) => [
      ...prev,
      ...SAMPLE_PROBLEMS.map((s) => ({
        ...s,
        id: crypto.randomUUID(),
        createdAt: now,
      })),
    ])
  }, [])

  return (
    <ProblemsContext.Provider
      value={{ problems, addProblem, updateProblem, removeProblem, loadSamples }}
    >
      {children}
    </ProblemsContext.Provider>
  )
}

export function useProblems() {
  const ctx = useContext(ProblemsContext)
  if (!ctx) throw new Error('useProblems must be used within ProblemsProvider')
  return ctx
}
