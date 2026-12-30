// 실행 : npm test
import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateCost, getStressTests, type CostInput } from './cost.ts'

const input: CostInput = {
  deposit: 2000, keyMoney: 3000, interior: 3000, equipment: 1500, opening: 300, reserveMonths: 3,
  rent: 200, maintenance: 20, staffCount: 1, staffPay: 250, ownerPay: 230, utilities: 100, etc: 100,
  materialRate: 40, cardRate: 1, deliveryShare: 20, deliveryRate: 25,
  capital: 10000, loanRate: 6, ticket: 20000, openDays: 26,
}

test('초기 비용, 부족 자금, 이자를 구한다', () => {
  const result = calculateCost(input)
  assert.equal(result.brokerage, 198) // (2000 + 200*100) * 0.9%
  assert.equal(result.oneOff, 9998)
  assert.equal(result.reserve, 2700) // 월 900 x 3
  assert.equal(result.shortage, 2698)
  assert.equal(result.interest, 13.49)
})

test('손익분기 매출에서는 이익이 0이다', () => {
  const result = calculateCost(input)
  assert.equal(result.variableRate, 46)
  assert.ok(Math.abs(result.profitAt(result.breakEven!)) < 1e-9)
  assert.equal(result.guestsPerDay, 33)
  assert.equal(result.paybackMonths(result.breakEven! - 1), null)
  assert.ok(result.runwayMonths(0)! > 2.9 && result.runwayMonths(0)! < 3)
})

test('변동비가 100%를 넘으면 손익분기점이 없다', () => {
  const result = calculateCost({ ...input, materialRate: 99 })
  assert.equal(result.breakEven, null)
  assert.equal(result.guestsPerDay, null)
})

test('나빠진 조건은 모두 이익을 줄인다', () => {
  const base = calculateCost(input).profitAt(3000)
  for (const item of getStressTests(input, 3000)) assert.ok(item.profit < base, item.label)
})
