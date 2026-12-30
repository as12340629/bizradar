import { useEffect, useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { fetchSimpleAnalysis } from '@/api/analysis-api'
import { fetchAreas } from '@/api/area-api'
import AreaMap from '@/components/AreaMap'
import { formatCount, formatWon } from '@/lib/format'
import {
  getLevelLimits,
  LEVEL_COLORS,
  NO_DATA_COLOR,
  type Metric,
} from '@/lib/level'
import { DISTRICTS, INDUSTRY_OPTIONS, industryLabel } from '@/lib/options'
import { loadStartChoice, toPlanUrl } from '@/lib/start-choice'
import type { SimpleAnalysis } from '@/types/analysis'
import type { Area } from '@/types/area'

const METRICS: { key: Metric; label: string }[] = [
  { key: 'storeCount', label: '매장 수' },
  { key: 'salesAmount', label: '매출' },
]

function MapPage() {
  const [params, setParams] = useSearchParams()
  const district = params.get('district') ?? ''
  const industryCode = params.get('industry') ?? ''
  const [areas, setAreas] = useState<Area[]>([])
  const [areaCode, setAreaCode] = useState('')
  const [metric, setMetric] = useState<Metric>('storeCount')
  const [analysis, setAnalysis] = useState<SimpleAnalysis | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    fetchAreas(industryCode)
      .then((result) => {
        if (ignore) return
        setAreas(result)
        setError('')
      })
      .catch(() => {
        if (!ignore)
          setError('상권을 불러오지 못했습니다. 서버가 켜져 있는지 확인하세요.')
      })
    return () => {
      ignore = true
    }
  }, [industryCode])

  // 유동인구, 개업률, 폐업률은 업종까지 골랐을 때 가져온다
  useEffect(() => {
    if (!areaCode || !industryCode) return
    let ignore = false
    fetchSimpleAnalysis(areaCode, industryCode)
      .then((result) => {
        if (!ignore) setAnalysis(result)
      })
      .catch(() => {
        if (!ignore) setAnalysis(null)
      })
    return () => {
      ignore = true
    }
  }, [areaCode, industryCode])

  const visibleAreas = useMemo(
    () => areas.filter((area) => !district || area.districtName === district),
    [areas, district],
  )
  const levelLimits = useMemo(
    () => getLevelLimits(areas, metric),
    [areas, metric],
  )
  const selected =
    visibleAreas.find((area) => area.areaCode === areaCode) ?? null
  const kpi =
    analysis &&
    analysis.areaCode === areaCode &&
    analysis.industryCode === industryCode
      ? analysis.current
      : null

  const changeParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const facts: [string, string | null][] = selected
    ? [
        [
          '매장 수',
          selected.storeCount === null
            ? null
            : `${formatCount(selected.storeCount)}곳`,
        ],
        [
          '월 매출 합계',
          selected.salesAmount === null
            ? null
            : formatWon(selected.salesAmount / 3),
        ],
        ...(kpi
          ? ([
              [
                '분기 유동인구',
                kpi.floatingPopulation === null
                  ? null
                  : `${formatCount(kpi.floatingPopulation)}명`,
              ],
              [
                '개업률 / 폐업률',
                kpi.openRate === null
                  ? null
                  : `${kpi.openRate}% / ${kpi.closeRate}%`,
              ],
            ] as [string, string | null][])
          : []),
      ]
    : []

  return (
    <main className="relative h-[calc(100svh-4rem-1px)]">
      <h1 className="sr-only">서울 요식업 상권지도</h1>
      <AreaMap
        areas={visibleAreas}
        metric={metric}
        levelLimits={levelLimits}
        selectedArea={selected}
        onSelect={setAreaCode}
      />

      <div className="absolute inset-x-3 top-3 z-10 flex flex-wrap gap-2 md:right-auto">
        <select
          aria-label="자치구"
          className="field h-11 min-w-32 flex-1 md:w-40"
          value={district}
          onChange={(e) => changeParam('district', e.target.value)}
        >
          <option value="">서울 전체</option>
          {DISTRICTS.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <select
          aria-label="업종"
          className="field h-11 min-w-32 flex-1 md:w-40"
          value={industryCode}
          onChange={(e) => changeParam('industry', e.target.value)}
        >
          <option value="">요식업 전체</option>
          {INDUSTRY_OPTIONS.map((option) => (
            <option key={option.code} value={option.code}>
              {option.label}
            </option>
          ))}
        </select>
        <div role="radiogroup" aria-label="색 기준" className="flex gap-2">
          {METRICS.map(({ key, label }) => (
            <button
              key={key}
              role="radio"
              aria-checked={metric === key}
              className="choice h-11 px-4 font-semibold"
              onClick={() => setMetric(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="absolute top-32 left-3 z-10 rounded-md border bg-background px-4 py-3 text-sm text-destructive md:top-17">
          {error}
        </p>
      )}

      <div className="absolute right-3 bottom-3 z-10 max-md:bottom-8 flex flex-col items-end gap-2 max-md:left-3">
        {selected && (
          <section
            className="w-full rounded-md border bg-background p-5 md:w-80"
            aria-live="polite"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold tracking-[-0.04em]">
                  {selected.areaName}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {selected.districtName} {selected.areaTypeName},{' '}
                  {industryLabel(industryCode) || '요식업 전체'}
                </p>
              </div>
              <button
                className="focus-ring -m-2 rounded-md p-3 hover:bg-muted"
                aria-label="닫기"
                onClick={() => setAreaCode('')}
              >
                <X size={18} />
              </button>
            </div>
            <dl className="mt-4">
              {facts.map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-t py-2.5"
                >
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="font-bold tabular-nums">
                    {value ?? '데이터 없음'}
                  </dd>
                </div>
              ))}
            </dl>
            {industryCode && (
              <Link
                to={toPlanUrl({
                  ...loadStartChoice(),
                  industry: industryCode,
                  district: selected.districtName,
                })}
                className="button mt-3 h-11 w-full"
              >
                {selected.districtName} 비용 계산하기
              </Link>
            )}
          </section>
        )}
        <div className="flex items-center gap-1.5 rounded-md border bg-background px-3 py-2 text-xs">
          <span>적음</span>
          <span className="flex gap-0.5">
            {LEVEL_COLORS.map((color) => (
              <span
                key={color}
                className="h-3 w-5"
                style={{ backgroundColor: color }}
              />
            ))}
          </span>
          <span>많음</span>
          <span
            className="ml-2 size-3"
            style={{ backgroundColor: NO_DATA_COLOR }}
          />
          <span>데이터 없음</span>
        </div>
      </div>
    </main>
  )
}

export default MapPage
