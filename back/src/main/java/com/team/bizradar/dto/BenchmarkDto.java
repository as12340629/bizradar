package com.team.bizradar.dto;

import java.util.List;

// 자치구 + 업종의 평균 (창업 비용 계산의 비교 기준). 데이터가 없는 항목은 null
public record BenchmarkDto(
        String quarter,
        String districtName,
        String industryCode,
        String industryName,
        Long storeCount,
        Long monthlySalesPerStore,
        Long averageTicket,
        Double openRate,
        Double closeRate,
        List<AreaSales> topAreas
) {
    // 가게당 월 매출이 높은 상권
    public record AreaSales(String areaCode, String areaName, Long storeCount, Long monthlySalesPerStore) {
    }

    // 매출이 있는 상권만 모은 합계
    public record SalesTotal(Long salesAmount, Long salesCount, Long storeCount) {
    }

    public record StoreTotal(Long storeCount, Long openCount, Long closeCount) {
    }
}
