// 카카오맵 SDK 중 우리가 쓰는 부분만 타입으로 선언한다
declare namespace kakao.maps {
  function load(callback: () => void): void

  class LatLng {
    constructor(latitude: number, longitude: number)
  }

  class LatLngBounds {
    constructor(southWest: LatLng, northEast: LatLng)
  }

  class Map {
    constructor(container: HTMLElement, options: { center: LatLng; level: number })
    panTo(position: LatLng): void
    setBounds(bounds: LatLngBounds): void
  }

  type CircleOptions = {
    center: LatLng
    radius: number
    strokeWeight: number
    strokeColor: string
    strokeOpacity: number
    fillColor: string
    fillOpacity: number
    zIndex?: number
  }

  class Circle {
    constructor(options: CircleOptions)
    setMap(map: Map | null): void
  }

  class CustomOverlay {
    constructor(options: { position: LatLng; content: HTMLElement; yAnchor?: number; zIndex?: number })
    setMap(map: Map | null): void
  }

  namespace event {
    function addListener(target: Circle, type: string, handler: () => void): void
  }
}
