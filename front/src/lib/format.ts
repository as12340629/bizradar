// 503135509 -> 5억원, 12340000 -> 1,234만원
export const formatWon = (value: number) => formatManwon(value / 10_000)

// 만원 단위 : 12345 -> 1억 2,345만원
export const formatManwon = (value: number) => {
  const rounded = Math.round(Math.abs(value))
  const sign = value < 0 && rounded > 0 ? '-' : ''
  const eok = Math.floor(rounded / 10_000)
  const man = rounded % 10_000
  if (eok === 0) return `${sign}${man.toLocaleString('ko-KR')}만원`
  if (man === 0 || eok >= 100)
    return `${sign}${eok.toLocaleString('ko-KR')}억원`
  return `${sign}${eok}억 ${man.toLocaleString('ko-KR')}만원`
}

export const formatCount = (value: number) => value.toLocaleString('ko-KR')

// 20262 -> 2026년 2분기
export const formatQuarter = (quarter: string) =>
  `${quarter.slice(0, 4)}년 ${quarter.slice(4)}분기`
