package com.team.bizradar.service;

import java.util.List;

// 분석 대상 요식업. 카페(CS100010 커피-음료)와 디저트/베이커리(CS100005 제과점)는 제외한다.
public final class FoodIndustry {
    public static final List<String> CODES = List.of(
            "CS100001", // 한식음식점
            "CS100002", // 중식음식점
            "CS100003", // 일식음식점
            "CS100004", // 양식음식점
            "CS100006", // 패스트푸드점
            "CS100007", // 치킨전문점
            "CS100008", // 분식전문점
            "CS100009"  // 호프-간이주점
    );

    private FoodIndustry() {
    }

    // 업종을 고르지 않았으면 요식업 전체, 대상이 아닌 업종이면 빈 목록
    public static List<String> resolve(String industryCode) {
        if (industryCode == null || industryCode.isBlank()) return CODES;
        return CODES.contains(industryCode) ? List.of(industryCode) : List.of();
    }
}
