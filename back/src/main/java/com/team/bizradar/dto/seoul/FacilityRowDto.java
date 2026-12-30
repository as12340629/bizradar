package com.team.bizradar.dto.seoul;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

// 집객시설 (VwsmTrdarFcltyQq)
@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class FacilityRowDto {
    @JsonProperty("STDR_YYQU_CD")
    private String quarter;
    @JsonProperty("TRDAR_CD")
    private String areaCode;
    @JsonProperty("VIATR_FCLTY_CO")
    private Integer total;
    @JsonProperty("SUBWAY_STATN_CO")
    private Integer subway;
    @JsonProperty("BUS_STTN_CO")
    private Integer busStop;
    @JsonProperty("ELESCH_CO")
    private Integer elementary;
    @JsonProperty("MSKUL_CO")
    private Integer middle;
    @JsonProperty("HGSCHL_CO")
    private Integer high;
    @JsonProperty("UNIV_CO")
    private Integer university;
    @JsonProperty("GEHSPT_CO")
    private Integer generalHospital;
    @JsonProperty("GNRL_HSPTL_CO")
    private Integer hospital;
    @JsonProperty("BANK_CO")
    private Integer bank;
}
