import { useEffect, useRef, useState } from 'react'
import { loadKakaoMap } from '@/lib/kakao-map'
import { getLevelColor, type Metric } from '@/lib/level'
import type { Area } from '@/types/area'

type AreaMapProps = {
  areas: Area[]
  metric: Metric
  levelLimits: number[]
  selectedArea: Area | null
  onSelect: (areaCode: string) => void
}

// 상권 영역 데이터(API)에는 중심점과 면적만 있어서, 같은 면적의 원으로 표시한다
const toCircle = (area: Area, color: string, selected: boolean) =>
  new kakao.maps.Circle({
    center: new kakao.maps.LatLng(area.latitude, area.longitude),
    radius: Math.sqrt(area.areaSize / Math.PI),
    strokeWeight: selected ? 4 : 1,
    strokeColor: selected ? '#0b0c0e' : '#ffffff',
    strokeOpacity: 1,
    fillColor: color,
    fillOpacity: 0.65,
    zIndex: selected ? 2 : 1,
  })

function AreaMap({
  areas,
  metric,
  levelLimits,
  selectedArea,
  onSelect,
}: AreaMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<kakao.maps.Map | null>(null)
  const [error, setError] = useState('')

  // 지도 만들기 (처음 한 번)
  useEffect(() => {
    let ignore = false
    loadKakaoMap()
      .then(() => {
        if (ignore || !containerRef.current) return
        // 서울시청을 중심으로 시작
        const center = new kakao.maps.LatLng(37.5665, 126.978)
        setMap(new kakao.maps.Map(containerRef.current, { center, level: 8 }))
      })
      .catch((e: Error) => {
        if (!ignore) setError(e.message)
      })
    return () => {
      ignore = true
    }
  }, [])

  // 자치구를 바꾸면 그 지역이 꽉 차게 확대한다 (업종만 바꾸면 좌표가 같아 그대로 둔다)
  const south = Math.min(...areas.map((area) => area.latitude))
  const north = Math.max(...areas.map((area) => area.latitude))
  const west = Math.min(...areas.map((area) => area.longitude))
  const east = Math.max(...areas.map((area) => area.longitude))
  useEffect(() => {
    if (!map || !Number.isFinite(south)) return
    map.setBounds(
      new kakao.maps.LatLngBounds(
        new kakao.maps.LatLng(south, west),
        new kakao.maps.LatLng(north, east),
      ),
    )
  }, [map, south, north, west, east])

  // 상권 원 그리기
  useEffect(() => {
    if (!map) return
    const circles = areas.map((area) => {
      const circle = toCircle(
        area,
        getLevelColor(area[metric], levelLimits),
        false,
      )
      kakao.maps.event.addListener(circle, 'click', () =>
        onSelect(area.areaCode),
      )
      circle.setMap(map)
      return circle
    })
    return () => circles.forEach((circle) => circle.setMap(null))
  }, [map, areas, metric, levelLimits, onSelect])

  // 선택한 상권 강조 + 이름표
  useEffect(() => {
    if (!map || !selectedArea) return
    const position = new kakao.maps.LatLng(
      selectedArea.latitude,
      selectedArea.longitude,
    )
    const circle = toCircle(
      selectedArea,
      getLevelColor(selectedArea[metric], levelLimits),
      true,
    )
    const label = document.createElement('div')
    label.className =
      'rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white'
    label.textContent = selectedArea.areaName
    const overlay = new kakao.maps.CustomOverlay({
      position,
      content: label,
      yAnchor: 1.5,
      zIndex: 3,
    })
    circle.setMap(map)
    overlay.setMap(map)
    map.panTo(position)
    return () => {
      circle.setMap(null)
      overlay.setMap(null)
    }
  }, [map, selectedArea, metric, levelLimits])

  return (
    <div className="relative h-full bg-muted">
      <div ref={containerRef} className="h-full w-full" />
      {error && (
        <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-muted-foreground">
          {error}
        </p>
      )}
    </div>
  )
}

export default AreaMap
