import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ProblemInput } from '@tutoring/shared'
import { api } from '@/lib/api'
import { SAMPLE_PROBLEMS } from '@/data/sampleProblems'

export function useProblems() {
  const queryClient = useQueryClient()
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ['problems'] })

  const { data: problems = [], isLoading } = useQuery({
    queryKey: ['problems'],
    queryFn: api.problems.list,
  })

  const addMutation = useMutation({
    mutationFn: api.problems.create,
    onSuccess: invalidate,
  })
  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: number; input: ProblemInput }) =>
      api.problems.update(id, input),
    onSuccess: invalidate,
  })
  const removeMutation = useMutation({
    mutationFn: api.problems.remove,
    onSuccess: invalidate,
  })
  const loadSamplesMutation = useMutation({
    mutationFn: async () => {
      for (const sample of SAMPLE_PROBLEMS) {
        await api.problems.create(sample)
      }
    },
    onSuccess: invalidate,
  })

  return {
    problems,
    isLoading,
    addProblem: (input: ProblemInput) => addMutation.mutateAsync(input),
    updateProblem: (id: number, input: ProblemInput) =>
      updateMutation.mutateAsync({ id, input }),
    removeProblem: (id: number) => removeMutation.mutateAsync(id),
    loadSamples: () => loadSamplesMutation.mutateAsync(),
  }
}
