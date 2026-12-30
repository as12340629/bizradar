package com.team.bizradar.dto.seoul;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

// 직장인구 (VwsmTrdarWrcPopltnQq)
// 필드명(카멜) = DB 컬럼명(스네이크) 이다. SeoulDataLoader 가 이 규칙으로 저장한다.
@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class WorkerRowDto {
    @JsonProperty("STDR_YYQU_CD")
    private String quarter;
    @JsonProperty("TRDAR_CD")
    private String areaCode;
    @JsonProperty("TOT_WRC_POPLTN_CO")
    private Long workerTotal;
    @JsonProperty("ML_WRC_POPLTN_CO")
    private Long workerMale;
    @JsonProperty("FML_WRC_POPLTN_CO")
    private Long workerFemale;
}
