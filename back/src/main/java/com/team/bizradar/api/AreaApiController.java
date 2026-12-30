package com.team.bizradar.api;

import com.team.bizradar.dto.AreaDto;
import com.team.bizradar.dto.BenchmarkDto;
import com.team.bizradar.dto.IndustryDto;
import com.team.bizradar.dto.StoreRankingDto;
import com.team.bizradar.service.AreaService;
import com.team.bizradar.service.BenchmarkService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AreaApiController {
    private final AreaService areaService;
    private final BenchmarkService benchmarkService;

    // 상권 전체 목록 + 최신 분기 요식업 매장 수, 매출 (지도)
    @GetMapping("/areas")
    public List<AreaDto> findAreas(@RequestParam(required = false) String industryCode) {
        return areaService.findAreas(industryCode);
    }

    // 요식업 업종 목록 (카페, 제과점 제외)
    @GetMapping("/industries")
    public List<IndustryDto> findIndustries() {
        return areaService.findIndustries();
    }

    // 매장 수 TOP5
    @GetMapping("/rankings/stores")
    public StoreRankingDto rankStores(@RequestParam(required = false) String industryCode) {
        return areaService.rankStores(industryCode);
    }

    // 자치구 + 업종 평균 (창업 비용 계산의 비교 기준)
    @GetMapping("/benchmark")
    public BenchmarkDto findBenchmark(@RequestParam String district, @RequestParam String industryCode) {
        return benchmarkService.find(district, industryCode);
    }
}
