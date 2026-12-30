import type { Area } from '@/types/area'

export type Metric = 'storeCount' | 'salesAmount'

// 낮음 -> 높음 순서의 5단계 색 (한 가지 색의 밝기만 바꾼다)
export const LEVEL_COLORS = [
  '#84b9f3',
  '#519ced',
  '#257de0',
  '#1b64be',
  '#0e3d7e',
]
export const NO_DATA_COLOR = '#a3a3a3'

// 전체 상권을 값 순서로 5등분한 경계값
export const getLevelLimits = (areas: Area[], metric: Metric) => {
  const values = areas
    .map((area) => area[metric])
    .filter((value) => value !== null)
    .sort((a, b) => a - b)
  if (values.length === 0) return []
  return [0.2, 0.4, 0.6, 0.8].map(
    (rate) => values[Math.floor(values.length * rate)],
  )
}

export const getLevelColor = (value: number | null, limits: number[]) => {
  if (value === null) return NO_DATA_COLOR
  return LEVEL_COLORS[limits.filter((limit) => value >= limit).length]
}
