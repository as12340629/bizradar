package com.team.bizradar.service;

import com.team.bizradar.dto.BenchmarkDto;
import com.team.bizradar.dto.IndustryDto;
import com.team.bizradar.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Limit;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BenchmarkService {
    private static final int MIN_STORES = 10;

    private final CommercialAreaRepository areaRepository;
    private final AreaSalesStatRepository salesRepository;
    private final AreaStoreStatRepository storeRepository;

    public BenchmarkDto find(String districtName, String industryCode) {
        String quarter = salesRepository.findLatestQuarter()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "적재된 데이터가 없습니다."));
        if (!areaRepository.existsByDistrictName(districtName)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "없는 자치구입니다.");
        }
        IndustryDto industry = FoodIndustry.CODES.contains(industryCode)
                ? storeRepository.findIndustries(quarter, List.of(industryCode)).stream().findFirst().orElse(null)
                : null;
        if (industry == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "요식업 업종이 아닙니다.");
        }

        var sales = salesRepository.sumByDistrict(quarter, districtName, industryCode);
        var stores = storeRepository.sumByDistrict(quarter, districtName, industryCode);
        // 매출은 분기 합계이므로 매장 수로 나누고, 다시 3개월로 나눈다
        Long perStore = divide(sales.salesAmount(), sales.storeCount());
        return new BenchmarkDto(quarter, districtName, industryCode, industry.industryName(),
                stores.storeCount(),
                perStore == null ? null : perStore / 3,
                divide(sales.salesAmount(), sales.salesCount()),
                percent(stores.openCount(), stores.storeCount()),
                percent(stores.closeCount(), stores.storeCount()),
                salesRepository.findTopAreas(quarter, districtName, industryCode, MIN_STORES, Limit.of(5)));
    }

    static Long divide(Long value, Long by) {
        return value == null || by == null || by == 0 ? null : value / by;
    }

    // 소수 첫째 자리까지
    static Double percent(Long value, Long total) {
        return value == null || total == null || total == 0 ? null : Math.round(value * 1000.0 / total) / 10.0;
    }
}
