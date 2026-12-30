# BizRadar

서울에서 식당을 열려는 사람이 비용과 손익분기점을 미리 계산해 보는 웹 서비스입니다.
요식업 8개 업종만 다루고, 카페(커피-음료)와 제과점은 제외합니다.

| 화면 | 주소 | 내용 |
|---|---|---|
| 창업 조건 | `/` | 업종, 자치구, 인원, 보유 자금 선택 + 매장 수 TOP 5 |
| 비용 계산 | `/plan` | 권리금, 관리비 등 비용 입력, 손익분기점, 나빠졌을 때의 이익 |
| 지도만 보기 | `/map` | 상권별 매장 수, 매출 지도 |

- `back` : Spring Boot + JPA + MySQL
- `front` : React + TypeScript + Vite

## 1. 준비

| 키 | 발급처 | 넣는 곳 |
|---|---|---|
| 서울 열린데이터광장 인증키 | https://data.seoul.go.kr | 환경변수 `SEOUL_API_KEY` |
| 카카오 JavaScript 키 | https://developers.kakao.com | `front/.env` 의 `VITE_KAKAO_JS_KEY` |

- 카카오 콘솔에서 카카오맵 사용을 켜고, 웹 도메인에 `http://localhost:5173` 을 등록해야 지도가 나옵니다.
- DB 계정은 환경변수 `DB_USER`, `DB_PW` 로 바꿀 수 있습니다. `bizradar` DB와 테이블은 백엔드를 처음 실행할 때 만들어집니다.

## 2. 데이터 적재 (분기마다 한 번)

PowerShell 기준이며, `back` 폴더에서 실행합니다. 간단분석은 직전 분기와 비교하므로 두 분기를 넣습니다.

```powershell
$env:SEOUL_API_KEY = "발급받은 키"
.\gradlew bootRun --args="--load.quarters=20261,20262"
```

로그에 `적재 완료` 가 나오면 끝입니다. 같은 분기를 다시 적재해도 중복되지 않습니다.

## 3. 실행

```powershell
# back 폴더
.\gradlew bootRun
```

```powershell
# front 폴더
npm install
npm run dev
```

## 4. 데이터 주의사항

- 매출의 `THSMON_SELNG_AMT`(당월 매출)는 이름과 달리 **분기 합계**입니다. 월 매출과 비교할 때는 3으로 나눕니다.
- 성별·연령별 매출은 법인 매출이 빠져 있어, 합쳐도 총매출과 같지 않을 수 있습니다.
- 상주인구, 직장인구, 집객시설 API는 주소에 분기를 넣어도 전체 분기를 돌려줍니다. 그래서 적재 코드에서 분기를 골라냅니다.
- 상권 좌표는 위경도가 아니라 EPSG:5181 입니다. 적재할 때 위경도로 변환합니다.
- 상권 영역 API에는 경계선(Polygon)이 없고 중심점과 면적만 있어서, 지도에는 같은 면적의 원으로 표시합니다.
- 관광특구는 다른 상권과 영역이 겹칩니다. 여러 상권의 매출을 더할 때는 관광특구를 빼야 중복되지 않습니다.
- 소비 API 응답에는 소득 항목이 없습니다.

## 5. 비용 계산

- 계산식은 `front/src/lib/cost.ts`, 처음 값과 출처는 `front/src/lib/cost-fields.ts` 에 있습니다. 테스트는 `npm test` 로 실행합니다.
- 화면의 `공개 자료` 는 통계나 고시 금액, `가정값` 은 근거 통계를 찾지 못해 정한 값입니다. 둘 다 사용자가 바꿀 수 있습니다.
- 최저임금, 월세, 카드 수수료는 해마다 바뀌므로 갱신해야 합니다.

## 6. API

| 주소 | 설명 |
|---|---|
| `GET /api/areas?industryCode=` | 상권 목록 + 최신 분기 매장 수, 매출 |
| `GET /api/industries` | 요식업 업종 목록 |
| `GET /api/analysis/simple?areaCode=&industryCode=` | 간단분석 KPI 4종 |
| `GET /api/rankings/stores?industryCode=` | 매장 수 TOP 5 (자치구, 상권) |
| `GET /api/benchmark?district=&industryCode=` | 자치구 + 업종 평균 매출, 개·폐업률 |
