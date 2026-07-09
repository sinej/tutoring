export const GRADES = [
  '초1', '초2', '초3', '초4', '초5', '초6',
  '중1', '중2', '중3',
  '고1', '고2', '고3',
] as const

export type Grade = (typeof GRADES)[number]

export interface Student {
  id: string
  name: string
  grade: Grade
  school?: string
  phone?: string
  memo?: string
  createdAt: string
}

export type StudentInput = Omit<Student, 'id' | 'createdAt'>

export const DIFFICULTIES = ['하', '중하', '중', '상', '최상'] as const

export type Difficulty = (typeof DIFFICULTIES)[number]

export interface Problem {
  id: string
  grade: Grade
  unit: string
  difficulty: Difficulty
  content: string
  answer: string
  createdAt: string
}

export type ProblemInput = Omit<Problem, 'id' | 'createdAt'>

export interface Worksheet {
  id: string
  title: string
  problemIds: string[]
  createdAt: string
}

export type WorksheetInput = Omit<Worksheet, 'id' | 'createdAt'>

export type ProblemResult = 'correct' | 'wrong'

// 학습지를 학생에게 출제한 기록. 채점 결과가 이 단위에 붙는다.
export interface Assignment {
  id: string
  worksheetId: string
  studentId: string
  assignedAt: string
  gradedAt?: string
  results?: Record<string, ProblemResult> // problemId -> 정오답
}
