package com.team.bizradar.dto;

import java.util.List;

public record StoreRankingDto(String quarter, Long totalStoreCount, List<RankDto> districts, List<RankDto> areas) {
}
