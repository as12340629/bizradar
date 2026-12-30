package com.team.bizradar.dto.seoul;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

// 영역-상권 (TbgisTrdarRelm)
@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class AreaRowDto {
    @JsonProperty("TRDAR_CD")
    private String areaCode;
    @JsonProperty("TRDAR_CD_NM")
    private String areaName;
    @JsonProperty("TRDAR_SE_CD")
    private String areaTypeCode;
    @JsonProperty("TRDAR_SE_CD_NM")
    private String areaTypeName;
    @JsonProperty("SIGNGU_CD")
    private String districtCode;
    @JsonProperty("SIGNGU_CD_NM")
    private String districtName;
    @JsonProperty("ADSTRD_CD")
    private String dongCode;
    @JsonProperty("ADSTRD_CD_NM")
    private String dongName;
    // 위경도가 아니라 EPSG:5181 평면좌표(m) 이다
    @JsonProperty("XCNTS_VALUE")
    private Double x;
    @JsonProperty("YDNTS_VALUE")
    private Double y;
    @JsonProperty("RELM_AR")
    private Double areaSize;
}
