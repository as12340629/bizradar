const KAKAO_JS_KEY: string | undefined = import.meta.env.VITE_KAKAO_JS_KEY

let loading: Promise<void> | null = null

// 카카오맵 SDK 를 한 번만 불러온다
export const loadKakaoMap = () => {
  if (!KAKAO_JS_KEY) {
    return Promise.reject(
      new Error('front/.env 에 VITE_KAKAO_JS_KEY 를 넣으면 지도가 표시됩니다.'),
    )
  }
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_JS_KEY}&autoload=false`
    script.onload = () => kakao.maps.load(resolve)
    script.onerror = () => {
      loading = null
      reject(
        new Error(
          '카카오맵을 불러오지 못했습니다. JavaScript 키와 등록된 도메인을 확인하세요.',
        ),
      )
    }
    document.head.appendChild(script)
  })
  return loading
}
