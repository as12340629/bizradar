package com.team.bizradar.api;

import com.team.bizradar.dto.SimpleAnalysisDto;
import com.team.bizradar.service.AnalysisService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analysis")
@RequiredArgsConstructor
public class AnalysisApiController {
    private final AnalysisService analysisService;

    // 간단분석
    @GetMapping("/simple")
    public SimpleAnalysisDto simple(@RequestParam String areaCode, @RequestParam String industryCode) {
        return analysisService.simple(areaCode, industryCode);
    }
}
