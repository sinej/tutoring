import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type {
  Assignment,
  ProblemResult,
  Worksheet,
  WorksheetInput,
} from '@/types'

// students/problems 스토어와 같은 패턴: 백엔드 도입 전까지 localStorage 사용.
const WORKSHEETS_KEY = 'tutoring.worksheets'
const ASSIGNMENTS_KEY = 'tutoring.assignments'

function load<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T[]) : []
  } catch {
    return []
  }
}

interface WorksheetsContextValue {
  worksheets: Worksheet[]
  assignments: Assignment[]
  addWorksheet: (input: WorksheetInput) => Worksheet
  removeWorksheet: (id: string) => void
  assignWorksheet: (worksheetId: string, studentIds: string[]) => void
  unassign: (assignmentId: string) => void
  gradeAssignment: (
    assignmentId: string,
    results: Record<string, ProblemResult>,
  ) => void
}

const WorksheetsContext = createContext<WorksheetsContextValue | null>(null)

export function WorksheetsProvider({ children }: { children: ReactNode }) {
  const [worksheets, setWorksheets] = useState<Worksheet[]>(() =>
    load<Worksheet>(WORKSHEETS_KEY),
  )
  const [assignments, setAssignments] = useState<Assignment[]>(() =>
    load<Assignment>(ASSIGNMENTS_KEY),
  )

  useEffect(() => {
    localStorage.setItem(WORKSHEETS_KEY, JSON.stringify(worksheets))
  }, [worksheets])

  useEffect(() => {
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(assignments))
  }, [assignments])

  const addWorksheet = useCallback((input: WorksheetInput) => {
    const worksheet: Worksheet = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    setWorksheets((prev) => [...prev, worksheet])
    return worksheet
  }, [])

  const removeWorksheet = useCallback((id: string) => {
    setWorksheets((prev) => prev.filter((w) => w.id !== id))
    setAssignments((prev) => prev.filter((a) => a.worksheetId !== id))
  }, [])

  const assignWorksheet = useCallback(
    (worksheetId: string, studentIds: string[]) => {
      const now = new Date().toISOString()
      setAssignments((prev) => {
        const existing = new Set(
          prev
            .filter((a) => a.worksheetId === worksheetId)
            .map((a) => a.studentId),
        )
        const added = studentIds
          .filter((sid) => !existing.has(sid))
          .map((sid) => ({
            id: crypto.randomUUID(),
            worksheetId,
            studentId: sid,
            assignedAt: now,
          }))
        return [...prev, ...added]
      })
    },
    [],
  )

  const unassign = useCallback((assignmentId: string) => {
    setAssignments((prev) => prev.filter((a) => a.id !== assignmentId))
  }, [])

  const gradeAssignment = useCallback(
    (assignmentId: string, results: Record<string, ProblemResult>) => {
      setAssignments((prev) =>
        prev.map((a) =>
          a.id === assignmentId
            ? { ...a, results, gradedAt: new Date().toISOString() }
            : a,
        ),
      )
    },
    [],
  )

  return (
    <WorksheetsContext.Provider
      value={{
        worksheets,
        assignments,
        addWorksheet,
        removeWorksheet,
        assignWorksheet,
        unassign,
        gradeAssignment,
      }}
    >
      {children}
    </WorksheetsContext.Provider>
  )
}

export function useWorksheets() {
  const ctx = useContext(WorksheetsContext)
  if (!ctx)
    throw new Error('useWorksheets must be used within WorksheetsProvider')
  return ctx
}
