import {
  Beef,
  Beer,
  Drumstick,
  Fish,
  Pizza,
  Sandwich,
  Soup,
  Utensils,
  type LucideIcon,
} from 'lucide-react'

// 업종코드별 화면 표시 (카페, 제과점은 다루지 않는다)
export const INDUSTRY_OPTIONS: {
  code: string
  label: string
  example: string
  icon: LucideIcon
}[] = [
  { code: 'CS100001', label: '한식', example: '백반, 국밥, 고기', icon: Soup },
  {
    code: 'CS100004',
    label: '양식',
    example: '파스타, 스테이크',
    icon: Utensils,
  },
  {
    code: 'CS100003',
    label: '일식',
    example: '초밥, 라멘, 돈카츠',
    icon: Fish,
  },
  { code: 'CS100002', label: '중식', example: '짜장, 마라, 요리', icon: Beef },
  { code: 'CS100007', label: '치킨', example: '치킨 전문점', icon: Drumstick },
  { code: 'CS100008', label: '분식', example: '김밥, 떡볶이', icon: Sandwich },
  { code: 'CS100006', label: '패스트푸드', example: '버거, 피자', icon: Pizza },
  { code: 'CS100009', label: '주점', example: '호프, 간이주점', icon: Beer },
]

export const DISTRICTS =
  '강남구 강동구 강북구 강서구 관악구 광진구 구로구 금천구 노원구 도봉구 동대문구 동작구 마포구 서대문구 서초구 성동구 성북구 송파구 양천구 영등포구 용산구 은평구 종로구 중구 중랑구'.split(
    ' ',
  )

export const industryLabel = (code: string) =>
  INDUSTRY_OPTIONS.find((option) => option.code === code)?.label ?? ''
