import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { WorksheetInput } from '@tutoring/shared'
import { api } from '@/lib/api'

export function useWorksheets() {
  const queryClient = useQueryClient()
  const invalidateWorksheets = () =>
    queryClient.invalidateQueries({ queryKey: ['worksheets'] })
  const invalidateAssignments = () =>
    queryClient.invalidateQueries({ queryKey: ['assignments'] })

  const { data: worksheets = [], isLoading } = useQuery({
    queryKey: ['worksheets'],
    queryFn: api.worksheets.list,
  })
  const { data: assignments = [] } = useQuery({
    queryKey: ['assignments'],
    queryFn: api.assignments.list,
  })

  const addMutation = useMutation({
    mutationFn: api.worksheets.create,
    onSuccess: invalidateWorksheets,
  })
  const removeMutation = useMutation({
    mutationFn: api.worksheets.remove,
    onSuccess: () => {
      invalidateWorksheets()
      invalidateAssignments() // 출제 기록도 연쇄 삭제됨
    },
  })
  const assignMutation = useMutation({
    mutationFn: ({
      worksheetId,
      studentIds,
    }: {
      worksheetId: number
      studentIds: number[]
    }) => api.worksheets.assign(worksheetId, studentIds),
    onSuccess: invalidateAssignments,
  })
  const unassignMutation = useMutation({
    mutationFn: api.assignments.remove,
    onSuccess: invalidateAssignments,
  })
  const gradeMutation = useMutation({
    mutationFn: ({
      assignmentId,
      results,
    }: {
      assignmentId: number
      results: Record<string, boolean>
    }) => api.assignments.grade(assignmentId, results),
    onSuccess: invalidateAssignments,
  })

  return {
    worksheets,
    assignments,
    isLoading,
    addWorksheet: (input: WorksheetInput) => addMutation.mutateAsync(input),
    removeWorksheet: (id: number) => removeMutation.mutateAsync(id),
    assignWorksheet: (worksheetId: number, studentIds: number[]) =>
      assignMutation.mutateAsync({ worksheetId, studentIds }),
    unassign: (assignmentId: number) =>
      unassignMutation.mutateAsync(assignmentId),
    gradeAssignment: (assignmentId: number, results: Record<string, boolean>) =>
      gradeMutation.mutateAsync({ assignmentId, results }),
  }
}
