import type { Difficulty } from '@/types'

const difficultyStyles: Record<Difficulty, string> = {
  하: 'bg-green-50 text-green-700',
  중하: 'bg-teal-50 text-teal-700',
  중: 'bg-amber-50 text-amber-700',
  상: 'bg-orange-50 text-orange-700',
  최상: 'bg-red-50 text-red-700',
}

export default function DifficultyBadge({
  difficulty,
}: {
  difficulty: Difficulty
}) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${difficultyStyles[difficulty]}`}
    >
      {difficulty}
    </span>
  )
}
