package com.team.bizradar.dto;

// 간단분석 결과 : 핵심 KPI 4종 (매출, 유동인구, 점포 수, 개/폐업률)
// 해당 상권에 데이터가 없는 항목은 null 이다. 0 과 구분해야 한다.
public record SimpleAnalysisDto(
        String quarter,
        String previousQuarter,
        String areaCode,
        String areaName,
        String industryCode,
        String industryName,
        Kpi current,
        Kpi previous
) {
    public record Kpi(
            Long salesAmount,
            Long floatingPopulation,
            Integer storeCount,
            Integer franchiseCount,
            Double openRate,
            Double closeRate
    ) {
    }
}
