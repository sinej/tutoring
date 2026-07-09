import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { StudentInput } from '@tutoring/shared'
import { api } from '@/lib/api'

export function useStudents() {
  const queryClient = useQueryClient()
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ['students'] })

  const { data: students = [], isLoading } = useQuery({
    queryKey: ['students'],
    queryFn: api.students.list,
  })

  const addMutation = useMutation({
    mutationFn: api.students.create,
    onSuccess: invalidate,
  })
  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: number; input: StudentInput }) =>
      api.students.update(id, input),
    onSuccess: invalidate,
  })
  const removeMutation = useMutation({
    mutationFn: api.students.remove,
    onSuccess: invalidate,
  })

  return {
    students,
    isLoading,
    addStudent: (input: StudentInput) => addMutation.mutateAsync(input),
    updateStudent: (id: number, input: StudentInput) =>
      updateMutation.mutateAsync({ id, input }),
    removeStudent: (id: number) => removeMutation.mutateAsync(id),
  }
}
