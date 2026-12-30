-- 서울시 상권분석서비스 적재 테이블 (1단계)
-- 금액, 인구 컬럼은 INT 범위를 넘으므로 반드시 BIGINT 를 사용한다.
-- 통계 테이블에는 상권 마스터에 없는 과거 상권코드가 섞여 있을 수 있어 FK 를 걸지 않는다.

-- 상권 마스터 (TbgisTrdarRelm)
CREATE TABLE IF NOT EXISTS commercial_areas (
    area_code       VARCHAR(10)  NOT NULL COMMENT '상권코드',
    area_name       VARCHAR(100) NOT NULL COMMENT '상권명',
    area_type_code  VARCHAR(2)   NOT NULL COMMENT 'A 골목, D 발달, R 전통시장, U 관광특구',
    area_type_name  VARCHAR(20)  NOT NULL,
    district_code   VARCHAR(10)  NOT NULL COMMENT '자치구',
    district_name   VARCHAR(20)  NOT NULL,
    dong_code       VARCHAR(10)  NOT NULL COMMENT '행정동',
    dong_name       VARCHAR(30)  NOT NULL,
    latitude        DOUBLE       NOT NULL COMMENT '중심 위도 (EPSG:5181 -> WGS84 변환값)',
    longitude       DOUBLE       NOT NULL COMMENT '중심 경도',
    area_size       BIGINT       NOT NULL COMMENT '영역 면적(㎡)',
    PRIMARY KEY (area_code),
    INDEX idx_area_district (district_code)
) DEFAULT CHARSET = utf8mb4;

-- 추정매출 (VwsmTrdarSelngQq) : 분기 합계 금액
-- 성별, 연령별 합계는 법인 매출이 빠져 있어 총액보다 작을 수 있다.
CREATE TABLE IF NOT EXISTS area_sales_stats (
    id             BIGINT      NOT NULL AUTO_INCREMENT,
    quarter        VARCHAR(5)  NOT NULL COMMENT '기준 년분기 (예: 20262)',
    area_code      VARCHAR(10) NOT NULL,
    industry_code  VARCHAR(10) NOT NULL COMMENT '서비스업종코드 (CS...)',
    industry_name  VARCHAR(50) NOT NULL,
    sales_amount   BIGINT      NOT NULL COMMENT '분기 추정매출(원)',
    sales_count    BIGINT      NOT NULL COMMENT '분기 매출 건수',
    sales_mon      BIGINT      NOT NULL,
    sales_tue      BIGINT      NOT NULL,
    sales_wed      BIGINT      NOT NULL,
    sales_thu      BIGINT      NOT NULL,
    sales_fri      BIGINT      NOT NULL,
    sales_sat      BIGINT      NOT NULL,
    sales_sun      BIGINT      NOT NULL,
    sales_time00   BIGINT      NOT NULL COMMENT '00~06시',
    sales_time06   BIGINT      NOT NULL COMMENT '06~11시',
    sales_time11   BIGINT      NOT NULL COMMENT '11~14시',
    sales_time14   BIGINT      NOT NULL COMMENT '14~17시',
    sales_time17   BIGINT      NOT NULL COMMENT '17~21시',
    sales_time21   BIGINT      NOT NULL COMMENT '21~24시',
    sales_male     BIGINT      NOT NULL,
    sales_female   BIGINT      NOT NULL,
    sales_age10    BIGINT      NOT NULL,
    sales_age20    BIGINT      NOT NULL,
    sales_age30    BIGINT      NOT NULL,
    sales_age40    BIGINT      NOT NULL,
    sales_age50    BIGINT      NOT NULL,
    sales_age60    BIGINT      NOT NULL COMMENT '60대 이상',
    PRIMARY KEY (id),
    UNIQUE KEY uk_sales (quarter, area_code, industry_code),
    INDEX idx_sales_area (area_code, industry_code, quarter),
    INDEX idx_sales_industry (industry_code, quarter)
) DEFAULT CHARSET = utf8mb4;

-- 점포 (VwsmTrdarStorQq)
CREATE TABLE IF NOT EXISTS area_store_stats (
    id                    BIGINT      NOT NULL AUTO_INCREMENT,
    quarter               VARCHAR(5)  NOT NULL,
    area_code             VARCHAR(10) NOT NULL,
    industry_code         VARCHAR(10) NOT NULL,
    industry_name         VARCHAR(50) NOT NULL,
    store_count           INT         NOT NULL COMMENT '일반 점포 수 (프랜차이즈 제외)',
    franchise_count       INT         NOT NULL COMMENT '프랜차이즈 점포 수',
    similar_store_count   INT         NOT NULL COMMENT '유사업종 점포 수 (일반 + 프랜차이즈)',
    open_rate             DOUBLE      NOT NULL COMMENT '개업률(%)',
    open_count            INT         NOT NULL,
    close_rate            DOUBLE      NOT NULL COMMENT '폐업률(%)',
    close_count           INT         NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_store (quarter, area_code, industry_code),
    INDEX idx_store_area (area_code, industry_code, quarter)
) DEFAULT CHARSET = utf8mb4;

-- 유동/상주/직장인구 + 집객시설 + 소비
-- API 5개를 (분기, 상권) 한 행에 나눠 채우므로, 아직 적재되지 않은 값은 NULL 이다.
CREATE TABLE IF NOT EXISTS area_population_stats (
    id                      BIGINT      NOT NULL AUTO_INCREMENT,
    quarter                 VARCHAR(5)  NOT NULL,
    area_code               VARCHAR(10) NOT NULL,
    -- 길단위인구 (VwsmTrdarFlpopQq)
    floating_total          BIGINT COMMENT '분기 유동인구',
    floating_male           BIGINT,
    floating_female         BIGINT,
    floating_age10          BIGINT,
    floating_age20          BIGINT,
    floating_age30          BIGINT,
    floating_age40          BIGINT,
    floating_age50          BIGINT,
    floating_age60          BIGINT,
    floating_time00         BIGINT,
    floating_time06         BIGINT,
    floating_time11         BIGINT,
    floating_time14         BIGINT,
    floating_time17         BIGINT,
    floating_time21         BIGINT,
    floating_mon            BIGINT,
    floating_tue            BIGINT,
    floating_wed            BIGINT,
    floating_thu            BIGINT,
    floating_fri            BIGINT,
    floating_sat            BIGINT,
    floating_sun            BIGINT,
    -- 상주인구 (VwsmTrdarRepopQq)
    resident_total          BIGINT,
    resident_male           BIGINT,
    resident_female         BIGINT,
    household_total         BIGINT,
    -- 직장인구 (VwsmTrdarWrcPopltnQq)
    worker_total            BIGINT,
    worker_male             BIGINT,
    worker_female           BIGINT,
    -- 집객시설 (VwsmTrdarFcltyQq)
    facility_total          INT,
    facility_subway         INT,
    facility_bus_stop       INT,
    facility_school         INT COMMENT '초/중/고 합계',
    facility_university     INT,
    facility_hospital       INT COMMENT '종합병원 + 일반병원',
    facility_bank           INT,
    -- 소비 (trdarNcmCnsmp) : 현재 API 응답에는 소득 항목이 없다
    expenditure_total       BIGINT COMMENT '지출 총액(원)',
    expenditure_food        BIGINT,
    expenditure_clothing    BIGINT,
    expenditure_living      BIGINT,
    expenditure_medical     BIGINT,
    expenditure_transport   BIGINT,
    expenditure_leisure     BIGINT,
    expenditure_culture     BIGINT,
    expenditure_education   BIGINT,
    expenditure_pleasure    BIGINT COMMENT '유흥',
    PRIMARY KEY (id),
    UNIQUE KEY uk_population (quarter, area_code),
    INDEX idx_population_area (area_code, quarter)
) DEFAULT CHARSET = utf8mb4;
