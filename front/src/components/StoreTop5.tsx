import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchStoreRanking } from '@/api/area-api'
import { formatCount, formatQuarter } from '@/lib/format'
import { INDUSTRY_OPTIONS } from '@/lib/options'
import type { StoreRanking } from '@/types/area'

const TABS = [
  { key: 'districts', label: '자치구' },
  { key: 'areas', label: '상권' },
] as const

function StoreTop5() {
  const [industryCode, setIndustryCode] = useState('')
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('districts')
  const [ranking, setRanking] = useState<StoreRanking | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let ignore = false
    fetchStoreRanking(industryCode)
      .then((result) => {
        if (ignore) return
        setRanking(result)
        setFailed(false)
      })
      .catch(() => {
        if (!ignore) setFailed(true)
      })
    return () => {
      ignore = true
    }
  }, [industryCode])

  const rows = ranking?.[tab] ?? []
  const max = rows[0]?.storeCount ?? 1

  return (
    <section className="page py-20 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="display text-[clamp(3rem,8vw,7rem)]">
          매장 수
          <br />
          TOP 5
        </h2>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <div role="radiogroup" aria-label="순위 기준" className="flex gap-2">
            {TABS.map(({ key, label }) => (
              <button
                key={key}
                role="radio"
                aria-checked={tab === key}
                className="choice h-12 px-4 font-semibold"
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <select
            aria-label="업종"
            className="field min-w-40 flex-1"
            value={industryCode}
            onChange={(e) => setIndustryCode(e.target.value)}
          >
            <option value="">요식업 전체</option>
            {INDUSTRY_OPTIONS.map((option) => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {failed && (
        <p className="mt-8 text-destructive">
          순위를 불러오지 못했습니다. 서버가 켜져 있는지 확인하세요.
        </p>
      )}
      {ranking && !failed && rows.length === 0 && (
        <p className="mt-8 text-muted-foreground">
          적재된 데이터가 없습니다. README의 데이터 적재 방법을 확인하세요.
        </p>
      )}

      <ol className="mt-12 min-h-[28rem]">
        {rows.map((row, i) => (
          <li
            key={`${industryCode}-${tab}-${row.name}`}
            className="border-t last:border-b"
          >
            <Link
              to={`/map?${new URLSearchParams({ district: row.districtName, industry: industryCode })}`}
              className="focus-ring group grid grid-cols-[2rem_1fr_auto] items-center gap-x-4 py-5 md:grid-cols-[5rem_minmax(0,1fr)_minmax(0,1fr)_9rem]"
            >
              <span className="index">[{i + 1}]</span>
              <span className="text-2xl font-bold tracking-[-0.04em] group-hover:text-primary md:text-4xl">
                {row.name}
                {tab === 'areas' && (
                  <span className="ml-3 text-sm font-medium tracking-normal text-muted-foreground">
                    {row.districtName}
                  </span>
                )}
              </span>
              <span className="order-last col-span-3 mt-3 md:order-none md:col-span-1 md:mt-0">
                <span
                  className="rank-bar block"
                  style={{ width: `${(row.storeCount / max) * 100}%` }}
                />
              </span>
              <span className="text-right text-xl font-semibold tabular-nums md:text-2xl">
                {formatCount(row.storeCount)}곳
              </span>
            </Link>
          </li>
        ))}
      </ol>

      {ranking && rows.length > 0 && (
        <p className="mt-5 max-w-3xl text-sm leading-6 text-muted-foreground">
          {formatQuarter(ranking.quarter)}, 서울시가 정한 상권 안의 매장{' '}
          {formatCount(ranking.totalStoreCount)}곳을 셌습니다. 다른 상권과
          겹치는 관광특구는 뺐습니다. 매장이 많은 곳은 손님도 많지만 경쟁도
          심합니다.
        </p>
      )}
    </section>
  )
}

export default StoreTop5
