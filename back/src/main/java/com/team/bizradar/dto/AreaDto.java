package com.team.bizradar.dto;

// 상권 한 개 + 최신 분기 요식업 매장 수, 추정매출
// 업종을 고르면 그 업종만, 아니면 요식업 전체 합계. 데이터가 없으면 null
public record AreaDto(
        String areaCode,
        String areaName,
        String areaTypeName,
        String districtName,
        String dongName,
        double latitude,
        double longitude,
        Long areaSize,
        Long storeCount,
        Long salesAmount
) {
}
