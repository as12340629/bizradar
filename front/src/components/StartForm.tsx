import { useState, type ReactNode, type SubmitEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { formatManwon } from '@/lib/format'
import { loadStartChoice, saveStartChoice, toPlanUrl } from '@/lib/start-choice'
import { DISTRICTS, INDUSTRY_OPTIONS } from '@/lib/options'

const PEOPLE = [1, 2, 3, 4, 5, 6]
const CAPITALS = [3000, 5000, 10000, 20000]

type QuestionProps = {
  number: number
  title: string
  description: string
  children: ReactNode
}

function Question({ number, title, description, children }: QuestionProps) {
  return (
    <fieldset className="grid gap-5 border-t py-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-10 md:py-10">
      <legend className="sr-only">{title}</legend>
      <div className="flex gap-5">
        <span className="index pt-1.5" aria-hidden>
          [{number}]
        </span>
        <div>
          <h3 className="text-2xl font-bold tracking-[-0.03em]">{title}</h3>
          <p className="mt-2 text-muted-foreground">{description}</p>
        </div>
      </div>
      <div>{children}</div>
    </fieldset>
  )
}

function StartForm() {
  const navigate = useNavigate()
  const [start] = useState(loadStartChoice)
  const [industryCode, setIndustryCode] = useState(start.industry)
  const [district, setDistrict] = useState(start.district)
  const [people, setPeople] = useState(start.people)
  const [capital, setCapital] = useState(start.capital)

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    const choice = { industry: industryCode, district, people, capital }
    saveStartChoice(choice)
    navigate(toPlanUrl(choice))
  }

  return (
    <form id="start" onSubmit={handleSubmit} className="page scroll-mt-16">
      <Question
        number={1}
        title="어떤 식당을 준비하나요?"
        description="카페와 베이커리는 다루지 않습니다."
      >
        <div
          role="radiogroup"
          aria-label="업종"
          className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {INDUSTRY_OPTIONS.map(({ code, label, example, icon: Icon }) => (
            <button
              key={code}
              type="button"
              role="radio"
              aria-checked={industryCode === code}
              className="choice p-4"
              onClick={() => setIndustryCode(code)}
            >
              <Icon size={26} strokeWidth={1.6} />
              <span className="mt-6 block text-lg font-bold">{label}</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                {example}
              </span>
            </button>
          ))}
        </div>
      </Question>

      <Question
        number={2}
        title="서울 어디에 여나요?"
        description="자치구 평균 매출과 매장 수를 가져옵니다."
      >
        <select
          aria-label="자치구"
          className="field sm:max-w-xs"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
        >
          {DISTRICTS.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </Question>

      <Question
        number={3}
        title="몇 명이 일하나요?"
        description="본인을 포함한 인원입니다. 인건비 계산에 씁니다."
      >
        <div
          role="radiogroup"
          aria-label="일하는 인원"
          className="flex flex-wrap gap-2"
        >
          {PEOPLE.map((count) => (
            <button
              key={count}
              type="button"
              role="radio"
              aria-checked={people === count}
              className="choice h-12 min-w-16 px-4 text-center font-semibold"
              onClick={() => setPeople(count)}
            >
              {count === 1 ? '나 혼자' : `${count}명`}
            </button>
          ))}
        </div>
      </Question>

      <Question
        number={4}
        title="가진 돈은 얼마인가요?"
        description="보증금, 공사비, 초기 운영비를 모두 낼 돈입니다."
      >
        <div
          role="radiogroup"
          aria-label="보유 자금"
          className="flex flex-wrap gap-2"
        >
          {CAPITALS.map((amount) => (
            <button
              key={amount}
              type="button"
              role="radio"
              aria-checked={capital === amount}
              className="choice h-12 px-4 font-semibold"
              onClick={() => setCapital(amount)}
            >
              {formatManwon(amount)}
            </button>
          ))}
          <label className="flex h-12 items-center gap-2 rounded-md border px-4 focus-within:border-primary">
            <span className="text-sm text-muted-foreground">직접 입력</span>
            <input
              className="w-20 text-right font-semibold outline-none"
              inputMode="numeric"
              value={capital.toLocaleString('ko-KR')}
              onChange={(e) =>
                setCapital(
                  Number(e.target.value.replace(/\D/g, '').slice(0, 7)),
                )
              }
            />
            <span className="text-sm">만원</span>
          </label>
        </div>
      </Question>

      <div className="flex justify-end border-t py-8">
        <button
          type="submit"
          className="button h-16 w-full text-lg sm:w-auto sm:px-8"
        >
          비용과 손익분기점 계산하기
          <ArrowRight size={20} />
        </button>
      </div>
    </form>
  )
}

export default StartForm
