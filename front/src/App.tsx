import { Link, NavLink, Route, Routes } from 'react-router-dom'
import ScrollManager from '@/components/ScrollManager'
import Home from '@/pages/Home'
import MapPage from '@/pages/MapPage'
import Plan from '@/pages/Plan'

const navClass =
  'focus-ring rounded-md px-3 py-2 text-sm font-semibold whitespace-nowrap hover:bg-muted aria-[current=page]:text-primary'

function App() {
  return (
    <div>
      <ScrollManager />
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="page flex h-16 items-center justify-between gap-3">
          <Link
            to="/"
            className="focus-ring rounded-md text-xl font-extrabold tracking-[-0.05em]"
          >
            BizRadar
          </Link>
          <nav className="flex gap-1 md:rounded-md md:border md:p-0.5">
            <NavLink to="/" end className={navClass}>
              창업 조건
            </NavLink>
            <NavLink to="/map" className={navClass}>
              지도만 보기
            </NavLink>
          </nav>
          <span className="hidden text-sm text-muted-foreground md:block">
            서울에서 식당을 열려는 분께
          </span>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/plan" element={<Plan />} />
        <Route path="/map" element={<MapPage />} />
        <Route
          path="*"
          element={<div className="page py-20">페이지를 찾을 수 없습니다.</div>}
        />
      </Routes>
    </div>
  )
}

export default App
