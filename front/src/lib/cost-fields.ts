import type { CostInput } from '@/lib/cost'

// stat : 공개된 통계나 고시 금액, assume : 근거 통계를 찾지 못해 우리가 정한 가정값
type Basis = 'stat' | 'assume'

export type CostField = {
  key: keyof CostInput
  label: string
  unit: string
  basis: Basis
  hint: string
}

// 전국 중대형 상가 1층 월세 (한국부동산원 2026년 3분기) : ㎡당 26,700원
const RENT_PER_PYEONG = (2.67 * 400) / 121
// 2027년 최저임금 월 환산액 2,236,300원 (209시간)
const MINIMUM_PAY = 224
const DEFAULT_PYEONG = 20

export const getDefaultInput = (people: number, capital: number): CostInput => {
  const rent = Math.round(RENT_PER_PYEONG * DEFAULT_PYEONG)
  return {
    deposit: rent * 10,
    keyMoney: 3443,
    interior: 2881,
    equipment: 1500,
    opening: 300,
    reserveMonths: 3,
    rent,
    maintenance: 20,
    staffCount: Math.max(0, people - 1),
    staffPay: Math.round(MINIMUM_PAY * 1.1),
    ownerPay: MINIMUM_PAY,
    utilities: 120,
    etc: 80,
    materialRate: 41,
    cardRate: 1,
    deliveryShare: 0,
    deliveryRate: 25,
    capital,
    loanRate: 5,
    ticket: 0,
    openDays: 26,
  }
}

export const COST_GROUPS: {
  title: string
  description: string
  fields: CostField[]
}[] = [
  {
    title: '한 번 내는 돈',
    description: '계약하고 문을 열 때까지 들어갑니다.',
    fields: [
      {
        key: 'deposit',
        label: '보증금',
        unit: '만원',
        basis: 'assume',
        hint: '월세의 10배로 가정했습니다. 계약이 끝나면 돌려받는 돈입니다.',
      },
      {
        key: 'keyMoney',
        label: '권리금',
        unit: '만원',
        basis: 'stat',
        hint: '전국 상가 평균입니다(2024년 6월). 권리금이 없는 자리도 44%입니다. 나갈 때 돌려받는다는 보장은 없습니다.',
      },
      {
        key: 'interior',
        label: '인테리어',
        unit: '만원',
        basis: 'stat',
        hint: '일반음식점 평균입니다(2025년). 철거, 간판, 배기 공사가 포함됐는지 견적서에서 확인하세요.',
      },
      {
        key: 'equipment',
        label: '주방 설비와 집기',
        unit: '만원',
        basis: 'assume',
        hint: '화구, 냉장고, 후드, 테이블, 포스기입니다. 중고나 시설 인수로 줄일 수 있습니다.',
      },
      {
        key: 'opening',
        label: '첫 재료, 인허가, 홍보',
        unit: '만원',
        basis: 'assume',
        hint: '위생교육, 영업신고, 보건증, 첫 식재료, 개업 홍보입니다.',
      },
      {
        key: 'reserveMonths',
        label: '예비 운영비',
        unit: '개월',
        basis: 'assume',
        hint: '손님이 자리 잡기 전까지 고정비를 낼 돈입니다.',
      },
    ],
  },
  {
    title: '매달 내는 돈',
    description: '손님이 없어도 나갑니다.',
    fields: [
      {
        key: 'rent',
        label: '월세',
        unit: '만원',
        basis: 'stat',
        hint: '전국 중대형 상가 1층 평균으로 20평을 계산했습니다(2026년 3분기). 서울은 더 비싼 곳이 많으니 매물 가격으로 꼭 바꾸세요.',
      },
      {
        key: 'maintenance',
        label: '관리비',
        unit: '만원',
        basis: 'assume',
        hint: '건물마다 다릅니다. 수도, 주차, 청소가 포함되는지 물어보세요.',
      },
      {
        key: 'staffCount',
        label: '직원 수 (나 제외)',
        unit: '명',
        basis: 'assume',
        hint: '앞에서 고른 인원에서 본인을 뺐습니다.',
      },
      {
        key: 'staffPay',
        label: '직원 1명 인건비',
        unit: '만원',
        basis: 'stat',
        hint: '2027년 최저임금 월급 224만원에 4대보험 사업주 부담을 약 10%로 더했습니다. 퇴직금은 별도입니다.',
      },
      {
        key: 'ownerPay',
        label: '내 월급',
        unit: '만원',
        basis: 'assume',
        hint: '빼먹기 쉬운 비용입니다. 최저임금으로 넣었으니 생활비에 맞게 바꾸세요.',
      },
      {
        key: 'utilities',
        label: '전기, 가스, 수도',
        unit: '만원',
        basis: 'assume',
        hint: '화구와 냉난방에 따라 차이가 큽니다. 전 임차인의 고지서를 보여 달라고 하세요.',
      },
      {
        key: 'etc',
        label: '보험, 세무, 통신, 광고',
        unit: '만원',
        basis: 'assume',
        hint: '화재보험, 기장료, 인터넷, 정수기, 광고비입니다.',
      },
    ],
  },
  {
    title: '팔 때마다 나가는 돈',
    description: '매출에서 차지하는 비율입니다.',
    fields: [
      {
        key: 'materialRate',
        label: '재료비',
        unit: '%',
        basis: 'stat',
        hint: '외식업 평균입니다. 영업비용 중 44.5%(2024년)를 매출 기준으로 바꾼 값입니다.',
      },
      {
        key: 'cardRate',
        label: '카드 수수료',
        unit: '%',
        basis: 'stat',
        hint: '연 매출 3억~5억원 신용카드 우대율입니다(2026년 상반기). 3억원 이하는 0.4%입니다.',
      },
      {
        key: 'deliveryShare',
        label: '배달 매출 비중',
        unit: '%',
        basis: 'assume',
        hint: '배달을 할 계획이면 전체 매출 중 배달이 차지할 비율을 넣으세요.',
      },
      {
        key: 'deliveryRate',
        label: '배달 주문에 드는 비용',
        unit: '%',
        basis: 'assume',
        hint: '중개 수수료, 배달비, 포장재를 합친 비율입니다. 배달 비중이 0이면 계산에 들어가지 않습니다.',
      },
    ],
  },
  {
    title: '내 자금과 영업',
    description: '부족한 돈은 대출로 계산합니다.',
    fields: [
      {
        key: 'capital',
        label: '내가 가진 돈',
        unit: '만원',
        basis: 'assume',
        hint: '앞에서 고른 금액입니다.',
      },
      {
        key: 'loanRate',
        label: '대출 이자율',
        unit: '%',
        basis: 'assume',
        hint: '부족한 금액에만 붙습니다. 원금 상환은 포함하지 않았습니다.',
      },
      {
        key: 'ticket',
        label: '결제 1건 금액',
        unit: '원',
        basis: 'stat',
        hint: '선택한 자치구와 업종의 평균 결제 금액입니다. 여러 명이 함께 낸 결제도 1건입니다.',
      },
      {
        key: 'openDays',
        label: '한 달 영업일',
        unit: '일',
        basis: 'assume',
        hint: '주 1회 쉬는 것으로 계산했습니다.',
      },
    ],
  },
]

export const SOURCES = [
  {
    label: '상권, 매장 수, 매출: 서울시 상권분석서비스',
    url: 'https://data.seoul.go.kr/dataList/OA-15572/S/1/datasetView.do',
  },
  {
    label: '권리금: 한국부동산원 임대동향조사 보도',
    url: 'http://www.kueherald.co.kr/news/articleView.html?idxno=54156',
  },
  {
    label: '월세: 한국부동산원 2026년 3분기 보도',
    url: 'https://supple.kr/news/cmvta9dbnsqfpm5vucg0hrvbh',
  },
  {
    label: '인테리어: 외식업체 경영실태조사 보도',
    url: 'https://www.hankyung.com/article/2026062823211',
  },
  {
    label: '재료비: 외식업체 경영실태조사 보도',
    url: 'https://www.agrinet.co.kr/news/articleView.html?idxno=403563',
  },
  {
    label: '최저임금: 고용노동부 고시 해설',
    url: 'https://www.taxnet.co.kr/contents/taxnetpost/post-detail?id=4905',
  },
  {
    label: '카드 수수료: 금융위원회',
    url: 'https://www.fsc.go.kr/no010101/86274',
  },
]
