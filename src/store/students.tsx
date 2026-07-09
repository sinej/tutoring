import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Student, StudentInput } from '@/types'

// 백엔드 도입 전까지 localStorage를 저장소로 사용한다.
// 데이터 접근이 이 파일에 모여 있어, API로 전환할 때 여기만 바꾸면 된다.
const STORAGE_KEY = 'tutoring.students'

function loadStudents(): Student[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Student[]) : []
  } catch {
    return []
  }
}

interface StudentsContextValue {
  students: Student[]
  addStudent: (input: StudentInput) => Student
  updateStudent: (id: string, input: StudentInput) => void
  removeStudent: (id: string) => void
}

const StudentsContext = createContext<StudentsContextValue | null>(null)

export function StudentsProvider({ children }: { children: ReactNode }) {
  const [students, setStudents] = useState<Student[]>(loadStudents)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students))
  }, [students])

  const addStudent = useCallback((input: StudentInput) => {
    const student: Student = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    setStudents((prev) => [...prev, student])
    return student
  }, [])

  const updateStudent = useCallback((id: string, input: StudentInput) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...input } : s)),
    )
  }, [])

  const removeStudent = useCallback((id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id))
  }, [])

  return (
    <StudentsContext.Provider
      value={{ students, addStudent, updateStudent, removeStudent }}
    >
      {children}
    </StudentsContext.Provider>
  )
}

export function useStudents() {
  const ctx = useContext(StudentsContext)
  if (!ctx) throw new Error('useStudents must be used within StudentsProvider')
  return ctx
}
