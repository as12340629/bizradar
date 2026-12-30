import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

// 페이지를 옮기면 맨 위로, #start 처럼 위치가 있으면 그 위치로 이동한다
function ScrollManager() {
  const { pathname, hash } = useLocation()

  useLayoutEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  return null
}

export default ScrollManager
