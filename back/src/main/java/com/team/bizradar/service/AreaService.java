package com.team.bizradar.service;

import com.team.bizradar.dto.AreaDto;
import com.team.bizradar.dto.IndustryDto;
import com.team.bizradar.dto.StoreRankingDto;
import com.team.bizradar.repository.AreaSalesStatRepository;
import com.team.bizradar.repository.AreaStoreStatRepository;
import com.team.bizradar.repository.CommercialAreaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AreaService {
    private static final Limit TOP5 = Limit.of(5);

    private final CommercialAreaRepository areaRepository;
    private final AreaSalesStatRepository salesRepository;
    private final AreaStoreStatRepository storeRepository;

    public List<AreaDto> findAreas(String industryCode) {
        return areaRepository.findAllWithStats(latestQuarter(), FoodIndustry.resolve(industryCode));
    }

    public List<IndustryDto> findIndustries() {
        return storeRepository.findIndustries(latestQuarter(), FoodIndustry.CODES);
    }

    // 매장 수 TOP5 (자치구, 상권)
    public StoreRankingDto rankStores(String industryCode) {
        String quarter = latestQuarter();
        List<String> codes = FoodIndustry.resolve(industryCode);
        long total = storeRepository.findIndustries(quarter, codes).stream()
                .mapToLong(IndustryDto::storeCount).sum();
        return new StoreRankingDto(quarter, total,
                storeRepository.rankDistricts(quarter, codes, TOP5),
                storeRepository.rankAreas(quarter, codes, TOP5));
    }

    // 데이터가 아직 없으면 빈 문자열 (조회 결과가 비어서 화면에 안내가 나온다)
    private String latestQuarter() {
        return salesRepository.findLatestQuarter().orElse("");
    }
}
