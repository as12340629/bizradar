// 첫 화면에서 고른 조건. 다시 돌아와도 그대로 있도록 브라우저에 저장한다
export type StartChoice = {
  industry: string
  district: string
  people: number
  capital: number
}

const STORAGE_KEY = 'bizradar-start'
const DEFAULT_CHOICE: StartChoice = {
  industry: 'CS100001',
  district: '성동구',
  people: 2,
  capital: 10000,
}

export const loadStartChoice = (): StartChoice => {
  try {
    return {
      ...DEFAULT_CHOICE,
      ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}'),
    }
  } catch {
    return DEFAULT_CHOICE
  }
}

export const saveStartChoice = (choice: StartChoice) =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(choice))

export const toPlanUrl = (choice: StartChoice) =>
  `/plan?${new URLSearchParams({
    industry: choice.industry,
    district: choice.district,
    people: String(choice.people),
    capital: String(choice.capital),
  })}`
