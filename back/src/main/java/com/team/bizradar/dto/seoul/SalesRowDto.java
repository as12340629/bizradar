package com.team.bizradar.dto.seoul;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

// 추정매출 (VwsmTrdarSelngQq). THSMON(당월) 이라는 이름이지만 실제로는 분기 합계 금액이다.
// 필드명(카멜) = DB 컬럼명(스네이크) 이다. SeoulDataLoader 가 이 규칙으로 저장한다.
@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class SalesRowDto {
    @JsonProperty("STDR_YYQU_CD")
    private String quarter;
    @JsonProperty("TRDAR_CD")
    private String areaCode;
    @JsonProperty("SVC_INDUTY_CD")
    private String industryCode;
    @JsonProperty("SVC_INDUTY_CD_NM")
    private String industryName;
    @JsonProperty("THSMON_SELNG_AMT")
    private Long salesAmount;
    @JsonProperty("THSMON_SELNG_CO")
    private Long salesCount;
    @JsonProperty("MON_SELNG_AMT")
    private Long salesMon;
    @JsonProperty("TUES_SELNG_AMT")
    private Long salesTue;
    @JsonProperty("WED_SELNG_AMT")
    private Long salesWed;
    @JsonProperty("THUR_SELNG_AMT")
    private Long salesThu;
    @JsonProperty("FRI_SELNG_AMT")
    private Long salesFri;
    @JsonProperty("SAT_SELNG_AMT")
    private Long salesSat;
    @JsonProperty("SUN_SELNG_AMT")
    private Long salesSun;
    @JsonProperty("TMZON_00_06_SELNG_AMT")
    private Long salesTime00;
    @JsonProperty("TMZON_06_11_SELNG_AMT")
    private Long salesTime06;
    @JsonProperty("TMZON_11_14_SELNG_AMT")
    private Long salesTime11;
    @JsonProperty("TMZON_14_17_SELNG_AMT")
    private Long salesTime14;
    @JsonProperty("TMZON_17_21_SELNG_AMT")
    private Long salesTime17;
    @JsonProperty("TMZON_21_24_SELNG_AMT")
    private Long salesTime21;
    @JsonProperty("ML_SELNG_AMT")
    private Long salesMale;
    @JsonProperty("FML_SELNG_AMT")
    private Long salesFemale;
    @JsonProperty("AGRDE_10_SELNG_AMT")
    private Long salesAge10;
    @JsonProperty("AGRDE_20_SELNG_AMT")
    private Long salesAge20;
    @JsonProperty("AGRDE_30_SELNG_AMT")
    private Long salesAge30;
    @JsonProperty("AGRDE_40_SELNG_AMT")
    private Long salesAge40;
    @JsonProperty("AGRDE_50_SELNG_AMT")
    private Long salesAge50;
    @JsonProperty("AGRDE_60_ABOVE_SELNG_AMT")
    private Long salesAge60;
}
