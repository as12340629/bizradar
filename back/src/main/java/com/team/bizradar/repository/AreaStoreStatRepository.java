package com.team.bizradar.repository;

import com.team.bizradar.dto.BenchmarkDto;
import com.team.bizradar.dto.IndustryDto;
import com.team.bizradar.dto.RankDto;
import com.team.bizradar.entity.AreaStoreStatEntity;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

// 관광특구(U)는 다른 상권과 영역이 겹치므로 매장 수를 셀 때 뺀다
public interface AreaStoreStatRepository extends JpaRepository<AreaStoreStatEntity, Long> {
    Optional<AreaStoreStatEntity> findByQuarterAndAreaCodeAndIndustryCode(
            String quarter, String areaCode, String industryCode);

    @Query("""
            select new com.team.bizradar.dto.IndustryDto(st.industryCode, st.industryName, sum(st.similarStoreCount))
            from AreaStoreStatEntity st
            join CommercialAreaEntity a on a.areaCode = st.areaCode
            where st.quarter = :quarter and st.industryCode in :codes and a.areaTypeCode <> 'U'
            group by st.industryCode, st.industryName
            order by st.industryCode
            """)
    List<IndustryDto> findIndustries(String quarter, List<String> codes);

    @Query("""
            select new com.team.bizradar.dto.RankDto(a.districtName, a.districtName, sum(st.similarStoreCount))
            from AreaStoreStatEntity st
            join CommercialAreaEntity a on a.areaCode = st.areaCode
            where st.quarter = :quarter and st.industryCode in :codes and a.areaTypeCode <> 'U'
            group by a.districtName
            order by sum(st.similarStoreCount) desc
            """)
    List<RankDto> rankDistricts(String quarter, List<String> codes, Limit limit);

    @Query("""
            select new com.team.bizradar.dto.RankDto(a.areaName, a.districtName, sum(st.similarStoreCount))
            from AreaStoreStatEntity st
            join CommercialAreaEntity a on a.areaCode = st.areaCode
            where st.quarter = :quarter and st.industryCode in :codes and a.areaTypeCode <> 'U'
            group by a.areaCode, a.areaName, a.districtName
            order by sum(st.similarStoreCount) desc
            """)
    List<RankDto> rankAreas(String quarter, List<String> codes, Limit limit);

    @Query("""
            select new com.team.bizradar.dto.BenchmarkDto$StoreTotal(
                sum(st.similarStoreCount), sum(st.openCount), sum(st.closeCount))
            from AreaStoreStatEntity st
            join CommercialAreaEntity a on a.areaCode = st.areaCode
            where st.quarter = :quarter and st.industryCode = :industryCode
                and a.districtName = :districtName and a.areaTypeCode <> 'U'
            """)
    BenchmarkDto.StoreTotal sumByDistrict(String quarter, String districtName, String industryCode);
}
