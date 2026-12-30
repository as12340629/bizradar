package com.team.bizradar.dto.seoul;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

// 점포 (VwsmTrdarStorQq)
// 필드명(카멜) = DB 컬럼명(스네이크) 이다. SeoulDataLoader 가 이 규칙으로 저장한다.
@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class StoreRowDto {
    @JsonProperty("STDR_YYQU_CD")
    private String quarter;
    @JsonProperty("TRDAR_CD")
    private String areaCode;
    @JsonProperty("SVC_INDUTY_CD")
    private String industryCode;
    @JsonProperty("SVC_INDUTY_CD_NM")
    private String industryName;
    @JsonProperty("STOR_CO")
    private Integer storeCount;
    @JsonProperty("FRC_STOR_CO")
    private Integer franchiseCount;
    @JsonProperty("SIMILR_INDUTY_STOR_CO")
    private Integer similarStoreCount;
    @JsonProperty("OPBIZ_RT")
    private Double openRate;
    @JsonProperty("OPBIZ_STOR_CO")
    private Integer openCount;
    @JsonProperty("CLSBIZ_RT")
    private Double closeRate;
    @JsonProperty("CLSBIZ_STOR_CO")
    private Integer closeCount;
}
