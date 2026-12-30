package com.team.bizradar.service;

import com.team.bizradar.dto.SimpleAnalysisDto;
import com.team.bizradar.dto.SimpleAnalysisDto.Kpi;
import com.team.bizradar.entity.*;
import com.team.bizradar.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AnalysisService {
    private final CommercialAreaRepository areaRepository;
    private final AreaSalesStatRepository salesRepository;
    private final AreaStoreStatRepository storeRepository;
    private final AreaPopulationStatRepository populationRepository;

    // 간단분석 : 최신 분기 KPI + 직전 분기 KPI (증감 비교용)
    public SimpleAnalysisDto simple(String areaCode, String industryCode) {
        CommercialAreaEntity area = areaRepository.findById(areaCode)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "없는 상권입니다."));
        String quarter = salesRepository.findLatestQuarter()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "적재된 데이터가 없습니다."));
        String industryName = storeRepository.findIndustries(quarter, FoodIndustry.resolve(industryCode)).stream()
                .filter(industry -> industry.industryCode().equals(industryCode))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "없는 업종입니다."))
                .industryName();
        String previousQuarter = previousQuarter(quarter);
        return new SimpleAnalysisDto(quarter, previousQuarter, areaCode, area.getAreaName(),
                industryCode, industryName,
                findKpi(quarter, areaCode, industryCode),
                findKpi(previousQuarter, areaCode, industryCode));
    }

    private Kpi findKpi(String quarter, String areaCode, String industryCode) {
        var sales = salesRepository.findByQuarterAndAreaCodeAndIndustryCode(quarter, areaCode, industryCode);
        var store = storeRepository.findByQuarterAndAreaCodeAndIndustryCode(quarter, areaCode, industryCode);
        var population = populationRepository.findByQuarterAndAreaCode(quarter, areaCode);
        return new Kpi(
                sales.map(AreaSalesStatEntity::getSalesAmount).orElse(null),
                population.map(AreaPopulationStatEntity::getFloatingTotal).orElse(null),
                store.map(AreaStoreStatEntity::getSimilarStoreCount).orElse(null),
                store.map(AreaStoreStatEntity::getFranchiseCount).orElse(null),
                store.map(AreaStoreStatEntity::getOpenRate).orElse(null),
                store.map(AreaStoreStatEntity::getCloseRate).orElse(null));
    }

    // 20262 -> 20261, 20261 -> 20254
    static String previousQuarter(String quarter) {
        int year = Integer.parseInt(quarter.substring(0, 4));
        int q = Integer.parseInt(quarter.substring(4));
        return q == 1 ? (year - 1) + "4" : year + "" + (q - 1);
    }
}
