import type { CostInput, calculateCost } from '@/lib/cost'
import { formatManwon } from '@/lib/format'

type ReceiptProps = {
  title: string
  input: CostInput
  result: ReturnType<typeof calculateCost>
  sales: number
  salesLabel: string
  hasSalesData: boolean
  uncheckedCount: number
}

function Line({
  label,
  value,
  strong,
}: {
  label: string
  value: string
  strong?: boolean
}) {
  return (
    <div
      className={`flex justify-between gap-4 py-1 ${strong ? 'text-base font-bold' : 'text-sm'}`}
    >
      <dt className={strong ? '' : 'opacity-75'}>{label}</dt>
      <dd className="text-right tabular-nums">{value}</dd>
    </div>
  )
}

// 결과를 한 줄로 말해 준다
const getVerdict = (profit: number, shortage: number, salesLabel: string) => {
  if (profit < 0)
    return `지역 ${salesLabel} 팔면 매달 ${formatManwon(-profit)} 손해입니다.`
  if (shortage > 0)
    return `지역 ${salesLabel} 팔면 남지만, 시작할 돈이 ${formatManwon(shortage)} 모자랍니다.`
  return `지역 ${salesLabel} 팔면 내 월급 외에 매달 ${formatManwon(profit)} 남습니다.`
}

function Receipt({
  title,
  input,
  result,
  sales,
  salesLabel,
  hasSalesData,
  uncheckedCount,
}: ReceiptProps) {
  const profit = result.profitAt(sales)
  const payback = result.paybackMonths(sales)
  const runway = result.runwayMonths(sales)

  return (
    <div className="receipt">
      <div className="flex justify-between text-sm">
        <span className="font-bold">창업 견적서</span>
        <span className="opacity-75">{title}</span>
      </div>

      <p className="mt-6 text-sm opacity-75">손익분기점</p>
      {result.guestsPerDay === null ? (
        <p className="mt-1 text-2xl font-bold">
          {result.breakEven === null
            ? '팔수록 손해인 구조입니다'
            : '결제 금액과 영업일을 넣어 주세요'}
        </p>
      ) : (
        <p className="display mt-1 text-5xl">
          하루 {result.guestsPerDay.toLocaleString('ko-KR')}건
        </p>
      )}
      {result.breakEven !== null && (
        <p className="mt-2 text-sm">
          월 매출 {formatManwon(result.breakEven)}부터 남습니다. 결제 1건을{' '}
          {input.ticket.toLocaleString('ko-KR')}원으로 봤습니다.
        </p>
      )}

      {hasSalesData && (
        <div className="mt-4 rounded-sm bg-white/12 p-4">
          <p className="text-lg leading-7 font-bold text-pretty">
            {getVerdict(profit, result.shortage, salesLabel)}
          </p>
          {payback !== null && (
            <p className="mt-2 text-sm opacity-75">
              보증금을 뺀 투자금을 되찾는 데 약{' '}
              {Math.ceil(payback).toLocaleString('ko-KR')}개월 걸립니다.
            </p>
          )}
          {runway !== null && (
            <p className="mt-2 text-sm opacity-75">
              예비 운영비로 약 {Math.floor(runway)}개월 버틸 수 있습니다.
            </p>
          )}
        </div>
      )}

      <dl className="mt-5 border-t border-dashed border-white/40 pt-4">
        <Line
          label="보증금, 권리금, 공사, 설비 등"
          value={formatManwon(result.oneOff - result.brokerage)}
        />
        <Line
          label="중개보수 (법정 상한)"
          value={formatManwon(result.brokerage)}
        />
        <Line
          label={`예비 운영비 ${input.reserveMonths}개월`}
          value={formatManwon(result.reserve)}
        />
        <Line
          label="시작할 때 필요한 돈"
          value={formatManwon(result.total)}
          strong
        />
        <Line label="내가 가진 돈" value={formatManwon(input.capital)} />
        <Line
          label={result.shortage > 0 ? '모자란 돈' : '남는 돈'}
          value={formatManwon(
            result.shortage > 0
              ? result.shortage
              : input.capital - result.total,
          )}
          strong
        />
      </dl>

      <dl className="mt-4 border-t border-dashed border-white/40 pt-4">
        <Line
          label="월세와 관리비"
          value={formatManwon(input.rent + input.maintenance)}
        />
        <Line label="직원 인건비" value={formatManwon(result.labor)} />
        <Line label="내 월급" value={formatManwon(input.ownerPay)} />
        <Line
          label="공과금과 기타"
          value={formatManwon(input.utilities + input.etc)}
        />
        {result.interest > 0 && (
          <Line label="대출 이자" value={formatManwon(result.interest)} />
        )}
        <Line label="매달 고정비" value={formatManwon(result.fixed)} strong />
      </dl>

      {uncheckedCount > 0 && (
        <p className="mt-5 text-sm opacity-75">
          아직 직접 확인하지 않은 비용이 {uncheckedCount}개 있습니다. 실제
          견적으로 바꿀수록 정확해집니다.
        </p>
      )}
    </div>
  )
}

export default Receipt
