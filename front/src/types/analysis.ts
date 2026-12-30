// null 은 "데이터 없음" 이다. 0 과 구분한다.
export type Kpi = {
  salesAmount: number | null
  floatingPopulation: number | null
  storeCount: number | null
  franchiseCount: number | null
  openRate: number | null
  closeRate: number | null
}

export type SimpleAnalysis = {
  quarter: string
  previousQuarter: string
  areaCode: string
  areaName: string
  industryCode: string
  industryName: string
  current: Kpi
  previous: Kpi
}

// 자치구 + 업종 평균
export type Benchmark = {
  quarter: string
  districtName: string
  industryCode: string
  industryName: string
  storeCount: number | null
  monthlySalesPerStore: number | null
  averageTicket: number | null
  openRate: number | null
  closeRate: number | null
  topAreas: {
    areaCode: string
    areaName: string
    storeCount: number
    monthlySalesPerStore: number
  }[]
}
