import { useState } from 'react'
import type { CostField } from '@/lib/cost-fields'

type NumberFieldProps = {
  field: CostField
  value: number
  edited: boolean
  onChange: (value: number) => void
}

const BASIS_LABEL = { stat: '공개 자료', assume: '가정값' }

function NumberField({ field, value, edited, onChange }: NumberFieldProps) {
  // 5.5 처럼 소수점을 입력하는 중간 상태를 지키기 위해 글자를 따로 들고 있는다
  const [text, setText] = useState<string | null>(null)
  const isRate = field.unit === '%'
  const hintId = `hint-${field.key}`

  const handleChange = (raw: string) => {
    const cleaned = raw.replace(isRate ? /[^\d.]/g : /\D/g, '').slice(0, 7)
    const number = Number(cleaned)
    if (Number.isNaN(number)) return
    setText(cleaned)
    onChange(isRate ? Math.min(number, 100) : number)
  }

  return (
    <div className="grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-2 border-t py-5">
      <div>
        <label htmlFor={field.key} className="text-lg font-semibold">
          {field.label}
        </label>
        <span
          className={`ml-2.5 rounded-sm px-1.5 py-0.5 text-xs font-semibold ${
            edited
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground'
          }`}
        >
          {edited ? '내 값' : BASIS_LABEL[field.basis]}
        </span>
      </div>
      <div className="flex h-11 w-40 items-center gap-1.5 rounded-md border px-3 focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/30">
        <input
          id={field.key}
          aria-describedby={hintId}
          inputMode={isRate ? 'decimal' : 'numeric'}
          className="w-full min-w-0 text-right text-lg font-semibold tabular-nums outline-none"
          value={text ?? value.toLocaleString('ko-KR')}
          onFocus={(e) => e.target.select()}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={() => setText(null)}
        />
        <span className="shrink-0 text-sm text-muted-foreground">
          {field.unit}
        </span>
      </div>
      <p
        id={hintId}
        className="col-span-2 max-w-xl text-sm leading-6 text-muted-foreground"
      >
        {field.hint}
      </p>
    </div>
  )
}

export default NumberField
