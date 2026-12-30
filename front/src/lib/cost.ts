// 식당 창업 비용 계산. 금액 단위는 모두 만원, 비율은 % 이다.
export type CostInput = {
  // 한 번 내는 돈
  deposit: number
  keyMoney: number
  interior: number
  equipment: number
  opening: number
  reserveMonths: number
  // 매달 내는 돈
  rent: number
  maintenance: number
  staffCount: number
  staffPay: number
  ownerPay: number
  utilities: number
  etc: number
  // 팔 때마다 나가는 돈
  materialRate: number
  cardRate: number
  deliveryShare: number
  deliveryRate: number
  // 자금과 영업
  capital: number
  loanRate: number
  ticket: number // 객단가(원)
  openDays: number
}

export const calculateCost = (input: CostInput) => {
  // 상가 중개보수 상한 : (보증금 + 월세 x 100) x 0.9%, 부가세 별도
  const brokerage = Math.round((input.deposit + input.rent * 100) * 0.009)
  const labor = input.staffCount * input.staffPay
  const fixedBeforeInterest =
    input.rent +
    input.maintenance +
    labor +
    input.ownerPay +
    input.utilities +
    input.etc

  const oneOff =
    input.deposit +
    input.keyMoney +
    input.interior +
    input.equipment +
    input.opening +
    brokerage
  const reserve = fixedBeforeInterest * input.reserveMonths
  const total = oneOff + reserve
  const shortage = Math.max(0, total - input.capital)
  const interest = (shortage * input.loanRate) / 100 / 12
  const fixed = fixedBeforeInterest + interest

  const variableRate =
    input.materialRate +
    input.cardRate +
    (input.deliveryShare * input.deliveryRate) / 100
  const marginRate = 100 - variableRate
  // 팔수록 손해인 구조면 손익분기점이 없다
  const breakEven = marginRate > 0 ? fixed / (marginRate / 100) : null
  const guestsPerDay =
    breakEven === null || !input.ticket || !input.openDays
      ? null
      : Math.ceil((breakEven * 10_000) / input.ticket / input.openDays)

  const profitAt = (sales: number) => sales * (marginRate / 100) - fixed
  return {
    brokerage,
    labor,
    interest,
    oneOff,
    reserve,
    total,
    shortage,
    fixed,
    variableRate,
    breakEven,
    guestsPerDay,
    profitAt,
    // 회수할 돈 : 돌려받는 보증금과 남겨둔 예비비는 뺀다
    paybackMonths: (sales: number) => {
      const profit = profitAt(sales)
      return profit > 0 ? (oneOff - input.deposit) / profit : null
    },
    // 적자가 계속될 때 예비비로 버티는 개월 수
    runwayMonths: (sales: number) => {
      const profit = profitAt(sales)
      return profit < 0 ? reserve / -profit : null
    },
  }
}

// 조건이 나빠졌을 때의 월 이익
export const getStressTests = (input: CostInput, sales: number) => {
  const profit = (changed: Partial<CostInput>, changedSales = sales) =>
    calculateCost({ ...input, ...changed }).profitAt(changedSales)
  return [
    { label: '매출이 20% 줄면', profit: profit({}, sales * 0.8) },
    {
      label: '재료비가 5%p 오르면',
      profit: profit({ materialRate: input.materialRate + 5 }),
    },
    { label: '월세가 10% 오르면', profit: profit({ rent: input.rent * 1.1 }) },
    {
      label: '직원을 1명 더 쓰면',
      profit: profit({ staffCount: input.staffCount + 1 }),
    },
  ]
}
