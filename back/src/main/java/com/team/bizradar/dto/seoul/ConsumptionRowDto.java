package com.team.bizradar.dto.seoul;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

// 소비 (trdarNcmCnsmp)
// 필드명(카멜) = DB 컬럼명(스네이크) 이다. SeoulDataLoader 가 이 규칙으로 저장한다.
@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class ConsumptionRowDto {
    @JsonProperty("STDR_YYQU_CD")
    private String quarter;
    @JsonProperty("TRDAR_CD")
    private String areaCode;
    @JsonProperty("EXPNDTR_TOTAMT")
    private Long expenditureTotal;
    @JsonProperty("FDSTFFS_EXPNDTR_TOTAMT")
    private Long expenditureFood;
    @JsonProperty("CLTHS_FTWR_EXPNDTR_TOTAMT")
    private Long expenditureClothing;
    @JsonProperty("LVSPL_EXPNDTR_TOTAMT")
    private Long expenditureLiving;
    @JsonProperty("MCP_EXPNDTR_TOTAMT")
    private Long expenditureMedical;
    @JsonProperty("TRNSPORT_EXPNDTR_TOTAMT")
    private Long expenditureTransport;
    @JsonProperty("LSR_EXPNDTR_TOTAMT")
    private Long expenditureLeisure;
    @JsonProperty("CLTUR_EXPNDTR_TOTAMT")
    private Long expenditureCulture;
    @JsonProperty("EDC_EXPNDTR_TOTAMT")
    private Long expenditureEducation;
    @JsonProperty("PLESR_EXPNDTR_TOTAMT")
    private Long expenditurePleasure;
}
