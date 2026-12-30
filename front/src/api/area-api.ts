import { api } from '@/api/api'
import type { Area, Industry, StoreRanking } from '@/types/area'

// 상권 목록 + 최신 분기 매장 수, 매출 : GET /api/areas?industryCode=CS100001
export const fetchAreas = async (industryCode: string) => {
  const response = await api.get<Area[]>('/areas', {
    params: { industryCode: industryCode || undefined },
  })
  return response.data
}

// 요식업 업종 목록 : GET /api/industries
export const fetchIndustries = async () => {
  const response = await api.get<Industry[]>('/industries')
  return response.data
}

// 매장 수 TOP5 : GET /api/rankings/stores?industryCode=
export const fetchStoreRanking = async (industryCode: string) => {
  const response = await api.get<StoreRanking>('/rankings/stores', {
    params: { industryCode: industryCode || undefined },
  })
  return response.data
}
