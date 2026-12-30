export type Area = {
  areaCode: string
  areaName: string
  areaTypeName: string
  districtName: string
  dongName: string
  latitude: number
  longitude: number
  areaSize: number
  storeCount: number | null
  salesAmount: number | null
}

export type Industry = {
  industryCode: string
  industryName: string
  storeCount: number
}

export type Rank = {
  name: string
  districtName: string
  storeCount: number
}

export type StoreRanking = {
  quarter: string
  totalStoreCount: number
  districts: Rank[]
  areas: Rank[]
}
