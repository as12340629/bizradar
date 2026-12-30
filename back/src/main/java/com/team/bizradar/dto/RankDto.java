package com.team.bizradar.dto;

// 매장 수 순위 한 줄 (자치구 또는 상권). 상권이면 districtName 에 소속 자치구가 들어간다
public record RankDto(String name, String districtName, Long storeCount) {
}
