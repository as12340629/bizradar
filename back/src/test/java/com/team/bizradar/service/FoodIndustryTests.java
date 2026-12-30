package com.team.bizradar.service;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class FoodIndustryTests {
    @Test
    void 카페와_제과점은_대상이_아니다() {
        assertEquals(List.of(), FoodIndustry.resolve("CS100010"));
        assertEquals(List.of(), FoodIndustry.resolve("CS100005"));
        assertEquals(8, FoodIndustry.resolve(null).size());
        assertEquals(List.of("CS100001"), FoodIndustry.resolve("CS100001"));
    }

    @Test
    void 매장이_없으면_평균과_비율은_없음이다() {
        assertNull(BenchmarkService.divide(100L, 0L));
        assertNull(BenchmarkService.divide(null, 3L));
        assertNull(BenchmarkService.percent(1L, 0L));
        assertEquals(3.3, BenchmarkService.percent(1L, 30L));
    }

    @Test
    void 일분기의_직전은_작년_사분기다() {
        assertEquals("20254", AnalysisService.previousQuarter("20261"));
        assertEquals("20261", AnalysisService.previousQuarter("20262"));
    }
}
