import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StudentFormModal from '@/components/students/StudentFormModal'
import { useStudents } from '@/store/students'
import type { Student, StudentInput } from '@/types'

export default function StudentsPage() {
  const { students, addStudent, updateStudent, removeStudent } = useStudents()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Student | undefined>(undefined)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return students
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.school ?? '').toLowerCase().includes(q) ||
        s.grade.includes(q),
    )
  }, [students, query])

  function openCreate() {
    setEditing(undefined)
    setModalOpen(true)
  }

  function openEdit(student: Student) {
    setEditing(student)
    setModalOpen(true)
  }

  function handleSubmit(input: StudentInput) {
    if (editing) {
      updateStudent(editing.id, input)
    } else {
      addStudent(input)
    }
  }

  function handleRemove(student: Student) {
    if (window.confirm(`${student.name} 학생을 삭제할까요?`)) {
      removeStudent(student.id)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">학생 관리</h2>
          <p className="mt-1 text-sm text-gray-500">
            전체 {students.length}명
          </p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + 학생 등록
        </button>
      </div>

      <div className="mt-6">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="이름, 학교, 학년으로 검색"
          className="w-72 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center text-gray-400">
          {students.length === 0
            ? '등록된 학생이 없습니다. 첫 학생을 등록해보세요.'
            : '검색 결과가 없습니다.'}
        </div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-left text-gray-500">
                <th className="px-4 py-3 font-medium">이름</th>
                <th className="px-4 py-3 font-medium">학년</th>
                <th className="px-4 py-3 font-medium">학교</th>
                <th className="px-4 py-3 font-medium">연락처</th>
                <th className="px-4 py-3 font-medium">등록일</th>
                <th className="w-32 px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr
                  key={s.id}
                  onClick={() => navigate(`/students/${s.id}`)}
                  className="cursor-pointer border-b border-gray-100 last:border-0 hover:bg-gray-50"
                >
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                      {s.grade}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{s.school || '-'}</td>
                  <td className="px-4 py-3 text-gray-600">{s.phone || '-'}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(s.createdAt).toLocaleDateString('ko-KR')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        openEdit(s)
                      }}
                      className="rounded px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                    >
                      수정
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemove(s)
                      }}
                      className="rounded px-2 py-1 text-xs text-red-400 hover:bg-red-50 hover:text-red-600"
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <StudentFormModal
        open={modalOpen}
        student={editing}
        onSubmit={handleSubmit}
        onClose={() => setModalOpen(false)}
      />
    </div>
  )
}
