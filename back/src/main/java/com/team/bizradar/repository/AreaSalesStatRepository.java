package com.team.bizradar.repository;

import com.team.bizradar.dto.BenchmarkDto;
import com.team.bizradar.entity.AreaSalesStatEntity;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

// 관광특구(U)는 다른 상권과 영역이 겹치므로 여러 상권을 더할 때는 뺀다
public interface AreaSalesStatRepository extends JpaRepository<AreaSalesStatEntity, Long> {
    @Query("select max(s.quarter) from AreaSalesStatEntity s")
    Optional<String> findLatestQuarter();

    Optional<AreaSalesStatEntity> findByQuarterAndAreaCodeAndIndustryCode(
            String quarter, String areaCode, String industryCode);

    // 가게당 매출을 구하기 위해, 매출이 공개된 상권의 매장 수만 함께 더한다
    @Query("""
            select new com.team.bizradar.dto.BenchmarkDto$SalesTotal(
                sum(s.salesAmount), sum(s.salesCount), sum(st.similarStoreCount))
            from AreaSalesStatEntity s
            join AreaStoreStatEntity st
                on st.areaCode = s.areaCode and st.quarter = s.quarter and st.industryCode = s.industryCode
            join CommercialAreaEntity a on a.areaCode = s.areaCode
            where s.quarter = :quarter and s.industryCode = :industryCode
                and a.districtName = :districtName and a.areaTypeCode <> 'U'
            """)
    BenchmarkDto.SalesTotal sumByDistrict(String quarter, String districtName, String industryCode);

    // 매장이 너무 적으면 한 가게가 평균을 좌우하므로 minStores 이상인 상권만 본다
    @Query("""
            select new com.team.bizradar.dto.BenchmarkDto$AreaSales(
                a.areaCode, a.areaName, cast(st.similarStoreCount as long),
                cast(s.salesAmount / st.similarStoreCount / 3 as long))
            from AreaSalesStatEntity s
            join AreaStoreStatEntity st
                on st.areaCode = s.areaCode and st.quarter = s.quarter and st.industryCode = s.industryCode
            join CommercialAreaEntity a on a.areaCode = s.areaCode
            where s.quarter = :quarter and s.industryCode = :industryCode
                and a.districtName = :districtName and a.areaTypeCode <> 'U'
                and st.similarStoreCount >= :minStores
            order by s.salesAmount / st.similarStoreCount desc
            """)
    List<BenchmarkDto.AreaSales> findTopAreas(
            String quarter, String districtName, String industryCode, int minStores, Limit limit);
}
