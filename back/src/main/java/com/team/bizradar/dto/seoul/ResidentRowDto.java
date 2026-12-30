package com.team.bizradar.dto.seoul;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

// 상주인구 (VwsmTrdarRepopQq)
// 필드명(카멜) = DB 컬럼명(스네이크) 이다. SeoulDataLoader 가 이 규칙으로 저장한다.
@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class ResidentRowDto {
    @JsonProperty("STDR_YYQU_CD")
    private String quarter;
    @JsonProperty("TRDAR_CD")
    private String areaCode;
    @JsonProperty("TOT_REPOP_CO")
    private Long residentTotal;
    @JsonProperty("ML_REPOP_CO")
    private Long residentMale;
    @JsonProperty("FML_REPOP_CO")
    private Long residentFemale;
    @JsonProperty("TOT_HSHLD_CO")
    private Long householdTotal;
}
