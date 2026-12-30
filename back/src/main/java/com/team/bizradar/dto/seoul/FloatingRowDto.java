package com.team.bizradar.dto.seoul;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

// 길단위(유동)인구 (VwsmTrdarFlpopQq)
// 필드명(카멜) = DB 컬럼명(스네이크) 이다. SeoulDataLoader 가 이 규칙으로 저장한다.
@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class FloatingRowDto {
    @JsonProperty("STDR_YYQU_CD")
    private String quarter;
    @JsonProperty("TRDAR_CD")
    private String areaCode;
    @JsonProperty("TOT_FLPOP_CO")
    private Long floatingTotal;
    @JsonProperty("MON_FLPOP_CO")
    private Long floatingMon;
    @JsonProperty("TUES_FLPOP_CO")
    private Long floatingTue;
    @JsonProperty("WED_FLPOP_CO")
    private Long floatingWed;
    @JsonProperty("THUR_FLPOP_CO")
    private Long floatingThu;
    @JsonProperty("FRI_FLPOP_CO")
    private Long floatingFri;
    @JsonProperty("SAT_FLPOP_CO")
    private Long floatingSat;
    @JsonProperty("SUN_FLPOP_CO")
    private Long floatingSun;
    @JsonProperty("TMZON_00_06_FLPOP_CO")
    private Long floatingTime00;
    @JsonProperty("TMZON_06_11_FLPOP_CO")
    private Long floatingTime06;
    @JsonProperty("TMZON_11_14_FLPOP_CO")
    private Long floatingTime11;
    @JsonProperty("TMZON_14_17_FLPOP_CO")
    private Long floatingTime14;
    @JsonProperty("TMZON_17_21_FLPOP_CO")
    private Long floatingTime17;
    @JsonProperty("TMZON_21_24_FLPOP_CO")
    private Long floatingTime21;
    @JsonProperty("ML_FLPOP_CO")
    private Long floatingMale;
    @JsonProperty("FML_FLPOP_CO")
    private Long floatingFemale;
    @JsonProperty("AGRDE_10_FLPOP_CO")
    private Long floatingAge10;
    @JsonProperty("AGRDE_20_FLPOP_CO")
    private Long floatingAge20;
    @JsonProperty("AGRDE_30_FLPOP_CO")
    private Long floatingAge30;
    @JsonProperty("AGRDE_40_FLPOP_CO")
    private Long floatingAge40;
    @JsonProperty("AGRDE_50_FLPOP_CO")
    private Long floatingAge50;
    @JsonProperty("AGRDE_60_ABOVE_FLPOP_CO")
    private Long floatingAge60;
}
