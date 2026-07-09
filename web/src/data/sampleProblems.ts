import type { ProblemInput } from '@/types'

export const SAMPLE_PROBLEMS: ProblemInput[] = [
  {
    grade: '중1',
    unit: '정수와 유리수',
    difficulty: '하',
    content: '(-3) + (+7) - (-2) 를 계산하시오.',
    answer: '6',
  },
  {
    grade: '중1',
    unit: '일차방정식',
    difficulty: '중',
    content: '방정식 3x - 5 = 2x + 4 를 풀어 x의 값을 구하시오.',
    answer: 'x = 9',
  },
  {
    grade: '중1',
    unit: '일차방정식',
    difficulty: '상',
    content:
      '어떤 수의 3배에서 4를 뺀 값은 그 수의 2배에 5를 더한 값과 같다. 어떤 수를 구하시오.',
    answer: '9',
  },
  {
    grade: '중2',
    unit: '유리수와 순환소수',
    difficulty: '하',
    content: '분수 7/20 을 소수로 나타내시오.',
    answer: '0.35',
  },
  {
    grade: '중2',
    unit: '연립방정식',
    difficulty: '중',
    content: '연립방정식 x + y = 10, x - y = 2 를 풀어 x, y의 값을 구하시오.',
    answer: 'x = 6, y = 4',
  },
  {
    grade: '중2',
    unit: '일차함수',
    difficulty: '중하',
    content: '일차함수 y = 2x + 3 의 그래프의 y절편을 구하시오.',
    answer: '3',
  },
  {
    grade: '중2',
    unit: '연립방정식',
    difficulty: '최상',
    content:
      '두 자리 자연수가 있다. 각 자리 숫자의 합은 11이고, 십의 자리와 일의 자리 숫자를 바꾼 수는 처음 수보다 27만큼 크다. 처음 수를 구하시오.',
    answer: '47',
  },
  {
    grade: '중3',
    unit: '인수분해',
    difficulty: '중',
    content: 'x² + 5x + 6 을 인수분해하시오.',
    answer: '(x + 2)(x + 3)',
  },
  {
    grade: '중3',
    unit: '이차방정식',
    difficulty: '상',
    content: '이차방정식 x² - 4x + 3 = 0 의 두 근의 합과 곱을 구하시오.',
    answer: '합: 4, 곱: 3',
  },
  {
    grade: '고1',
    unit: '다항식',
    difficulty: '중',
    content: '(x + 2)³ 을 전개하시오.',
    answer: 'x³ + 6x² + 12x + 8',
  },
]
