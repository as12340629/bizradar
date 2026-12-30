import { api } from '@/api/api'
import type { Benchmark, SimpleAnalysis } from '@/types/analysis'

// 간단분석 : GET /api/analysis/simple?areaCode=..&industryCode=..
export const fetchSimpleAnalysis = async (areaCode: string, industryCode: string) => {
  const response = await api.get<SimpleAnalysis>('/analysis/simple', {
    params: { areaCode, industryCode },
  })
  return response.data
}

// 자치구 + 업종 평균 : GET /api/benchmark?district=..&industryCode=..
export const fetchBenchmark = async (district: string, industryCode: string) => {
  const response = await api.get<Benchmark>('/benchmark', {
    params: { district, industryCode },
  })
  return response.data
}
