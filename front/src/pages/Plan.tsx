import { useEffect, useState } from 'react'
import { ArrowUpRight, RotateCcw } from 'lucide-react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { fetchBenchmark } from '@/api/analysis-api'
import NumberField from '@/components/NumberField'
import Receipt from '@/components/Receipt'
import { calculateCost, getStressTests, type CostInput } from '@/lib/cost'
import { COST_GROUPS, getDefaultInput, SOURCES } from '@/lib/cost-fields'
import {
  formatCount,
  formatManwon,
  formatQuarter,
  formatWon,
} from '@/lib/format'
import { DISTRICTS, industryLabel } from '@/lib/options'
import type { Benchmark } from '@/types/analysis'

// 새로 고쳐도 직접 넣은 값이 남도록 브라우저에 저장한다
const STORAGE_KEY = 'bizradar-costs'
// 앞 화면에서 고르는 값은 저장하지 않는다
const FROM_START: (keyof CostInput)[] = ['capital', 'staffCount']

// 결제 금액은 업종마다 달라서 다른 조건으로 넘어가면 버린다
const NOT_STORED: (keyof CostInput)[] = [...FROM_START, 'ticket']

const loadEdits = (): Partial<CostInput> => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
  } catch {
    return {}
  }
}

const SALES_LEVELS = [
  { rate: 0.7, label: '평균의 70%' },
  { rate: 1, label: '평균만큼' },
  { rate: 1.3, label: '평균의 130%' },
]

function Plan() {
  const [params] = useSearchParams()
  const industryCode = params.get('industry') ?? ''
  const district = params.get('district') ?? ''
  const people = Number(params.get('people'))
  const capital = Number(params.get('capital'))
  const valid =
    industryLabel(industryCode) !== '' &&
    DISTRICTS.includes(district) &&
    people >= 1 &&
    capital >= 0

  const [edits, setEdits] = useState<Partial<CostInput>>(loadEdits)
  const [benchmark, setBenchmark] = useState<Benchmark | null>(null)
  const [failed, setFailed] = useState(false)
  const [salesRate, setSalesRate] = useState(1)

  useEffect(() => {
    if (!valid) return
    let ignore = false
    fetchBenchmark(district, industryCode)
      .then((result) => {
        if (!ignore) setBenchmark(result)
      })
      .catch(() => {
        if (!ignore) setFailed(true)
      })
    return () => {
      ignore = true
    }
  }, [valid, district, industryCode])

  // 조건 없이 들어오면 조건을 고르는 첫 화면으로 보낸다
  if (!valid) return <Navigate to="/" replace />

  const saveEdits = (next: Partial<CostInput>) => {
    setEdits(next)
    const stored = Object.fromEntries(
      Object.entries(next).filter(
        ([key]) => !NOT_STORED.includes(key as keyof CostInput),
      ),
    )
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
  }

  const input: CostInput = {
    ...getDefaultInput(people, capital),
    ticket: benchmark?.averageTicket ?? 0,
    ...edits,
  }
  const result = calculateCost(input)
  const averageSales = benchmark?.monthlySalesPerStore
    ? benchmark.monthlySalesPerStore / 10_000
    : null
  const sales = (averageSales ?? 0) * salesRate
  const uncheckedCount = COST_GROUPS.flatMap((group) => group.fields).filter(
    ({ key }) => edits[key] === undefined && !FROM_START.includes(key),
  ).length
  const title = `${district} ${industryLabel(industryCode)}`

  const facts = [
    ['가게당 월 매출', benchmark?.monthlySalesPerStore, formatWon],
    [
      '같은 업종 매장',
      benchmark?.storeCount,
      (v: number) => `${formatCount(v)}곳`,
    ],
    ['분기 개업률', benchmark?.openRate, (v: number) => `${v}%`],
    ['분기 폐업률', benchmark?.closeRate, (v: number) => `${v}%`],
  ] as const

  return (
    <main className="page pb-28">
      <section className="flex flex-wrap items-end justify-between gap-6 pt-14 pb-10 md:pt-20">
        <h1 className="display text-[clamp(3rem,9vw,8.5rem)]">
          {district}
          <br />
          {industryLabel(industryCode)}
        </h1>
        <Link to="/#start" className="button-line">
          조건 다시 고르기
        </Link>
      </section>

      {failed && (
        <p className="border-t py-5 text-destructive">
          지역 평균을 불러오지 못했습니다. 비용은 계산할 수 있지만 매출과
          비교하지는 못합니다.
        </p>
      )}
      <dl className="grid grid-cols-2 gap-x-6 border-t lg:grid-cols-4">
        {facts.map(([label, value, format]) => (
          <div key={label} className="py-6">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-2xl font-bold tracking-[-0.03em] md:text-3xl">
              {value == null
                ? benchmark || failed
                  ? '데이터 없음'
                  : '…'
                : format(value)}
            </dd>
          </div>
        ))}
      </dl>
      {benchmark && (
        <p className="pb-10 text-sm text-muted-foreground">
          {formatQuarter(benchmark.quarter)} 서울시 추정치의 평균입니다. 잘되는
          가게가 평균을 끌어올리므로, 새로 연 가게는 이보다 적게 벌 수 있습니다.
        </p>
      )}

      <div className="grid items-start gap-12 border-t pt-12 lg:grid-cols-[minmax(0,1fr)_25rem] xl:gap-20">
        <div className="space-y-14">
          {COST_GROUPS.map((group, i) => (
            <section key={group.title}>
              <div className="flex gap-5 pb-5">
                <span className="index pt-2.5" aria-hidden>
                  [{i + 1}]
                </span>
                <div>
                  <h2 className="text-3xl font-extrabold tracking-[-0.04em]">
                    {group.title}
                  </h2>
                  <p className="mt-1 text-muted-foreground">
                    {group.description}
                  </p>
                </div>
              </div>
              {group.fields.map((field) => (
                <NumberField
                  key={field.key}
                  field={field}
                  value={input[field.key]}
                  edited={
                    edits[field.key] !== undefined ||
                    FROM_START.includes(field.key)
                  }
                  onChange={(value) =>
                    saveEdits({ ...edits, [field.key]: value })
                  }
                />
              ))}
            </section>
          ))}
          <button className="button-line" onClick={() => saveEdits({})}>
            <RotateCcw size={15} />
            처음 값으로 되돌리기
          </button>
        </div>

        <aside className="max-lg:order-first lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto [scrollbar-width:thin]">
          {averageSales !== null && (
            <div
              role="radiogroup"
              aria-label="예상 매출"
              className="mb-3 grid grid-cols-3 gap-2"
            >
              {SALES_LEVELS.map(({ rate, label }) => (
                <button
                  key={rate}
                  role="radio"
                  aria-checked={salesRate === rate}
                  className="choice h-11 text-center text-sm font-semibold"
                  onClick={() => setSalesRate(rate)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <Receipt
            title={title}
            input={input}
            result={result}
            sales={sales}
            salesLabel={
              SALES_LEVELS.find(({ rate }) => rate === salesRate)?.label ?? ''
            }
            hasSalesData={averageSales !== null}
            uncheckedCount={uncheckedCount}
          />
        </aside>
      </div>

      {averageSales !== null && (
        <section className="mt-24">
          <h2 className="display text-[clamp(2.5rem,6vw,5rem)]">
            나빠지면 얼마 남을까
          </h2>
          <p className="mt-4 text-muted-foreground">
            월 매출 {formatManwon(sales)}에서 한 가지만 바뀌었을 때, 내 월급을
            뺀 뒤 남는 돈입니다.
          </p>
          <dl className="mt-8 grid border-t sm:grid-cols-2 sm:gap-x-10">
            {[
              { label: '지금 조건 그대로', profit: result.profitAt(sales) },
              ...getStressTests(input, sales),
            ].map(({ label, profit }) => (
              <div
                key={label}
                className="flex items-baseline justify-between gap-4 border-b py-5"
              >
                <dt className="font-medium">{label}</dt>
                <dd
                  className={`text-2xl font-bold tracking-[-0.03em] tabular-nums ${profit < 0 ? 'text-destructive' : ''}`}
                >
                  {formatManwon(profit)}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {benchmark && benchmark.topAreas.length > 0 && (
        <section className="mt-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="display text-[clamp(2.5rem,6vw,5rem)]">
              가게당 매출이 높은 상권
            </h2>
            <Link
              to={`/map?${new URLSearchParams({ district, industry: industryCode })}`}
              className="button-line"
            >
              지도에서 보기
              <ArrowUpRight size={16} />
            </Link>
          </div>
          <ol className="mt-8 border-t">
            {benchmark.topAreas.map((area, i) => (
              <li
                key={area.areaCode}
                className="grid grid-cols-[2rem_1fr_auto] items-baseline gap-4 border-b py-4 md:grid-cols-[5rem_1fr_8rem_12rem]"
              >
                <span className="index">[{i + 1}]</span>
                <span className="text-xl font-bold">{area.areaName}</span>
                <span className="hidden text-right text-muted-foreground md:block">
                  {formatCount(area.storeCount)}곳
                </span>
                <span className="text-right text-lg font-semibold tabular-nums">
                  월 {formatWon(area.monthlySalesPerStore)}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-muted-foreground">
            같은 업종 매장이 10곳 이상인 상권만 비교했습니다.
          </p>
        </section>
      )}

      <section className="mt-24 border-t pt-6 text-sm leading-7 text-muted-foreground">
        <p className="max-w-3xl">
          계산은 참고용입니다. 세금, 원금 상환, 퇴직금, 설비 교체비, 중개보수
          부가세는 들어 있지 않습니다. 계약하기 전에 매물 견적과 세무사,
          공인중개사의 확인을 받으세요.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-6">
          {SOURCES.map((source) => (
            <li key={source.url}>
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4 hover:text-foreground"
              >
                {source.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 좁은 화면에서는 값을 바꾸는 동안에도 결과가 보이게 아래에 붙인다 */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex justify-between gap-4 bg-foreground px-5 py-3 text-sm text-background lg:hidden">
        <span>
          손익분기점{' '}
          <b className="text-base">
            {result.guestsPerDay === null
              ? '없음'
              : `하루 ${formatCount(result.guestsPerDay)}건`}
          </b>
        </span>
        <span>
          {result.shortage > 0 ? '모자란 돈 ' : '남는 돈 '}
          <b className="text-base">
            {formatManwon(
              result.shortage > 0
                ? result.shortage
                : input.capital - result.total,
            )}
          </b>
        </span>
      </div>
    </main>
  )
}

export default Plan
