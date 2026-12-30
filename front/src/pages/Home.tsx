import { ArrowDown } from 'lucide-react'
import StartForm from '@/components/StartForm'
import StoreTop5 from '@/components/StoreTop5'

function Home() {
  return (
    <main>
      <section className="page flex min-h-[calc(78svh-4rem)] flex-col justify-between gap-12 pt-8 pb-10">
        <p className="ml-auto max-w-md text-lg leading-8 font-medium text-pretty">
          <span className="index mr-10">[A]</span>
          권리금, 관리비, 내 월급까지 넣어 보세요. 가게를 열기 전에 하루 몇 팀을
          받아야 남는지 알 수 있습니다.
        </p>
        <div className="flex items-end justify-between gap-6">
          <h1 className="display text-[clamp(4rem,15vw,14rem)]">
            열기 전에
            <br />
            계산부터.
          </h1>
          <a
            href="#start"
            aria-label="창업 조건 고르기"
            className="focus-ring mb-3 hidden rounded-md hover:text-primary md:block"
          >
            <ArrowDown className="size-20" strokeWidth={2.5} />
          </a>
        </div>
      </section>
      <StartForm />
      <StoreTop5 />
    </main>
  )
}

export default Home
