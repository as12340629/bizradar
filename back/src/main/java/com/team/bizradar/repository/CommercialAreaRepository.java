package com.team.bizradar.repository;

import com.team.bizradar.dto.AreaDto;
import com.team.bizradar.entity.CommercialAreaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface CommercialAreaRepository extends JpaRepository<CommercialAreaEntity, String> {
    boolean existsByDistrictName(String districtName);

    // 모든 상권 + 해당 분기의 매장 수, 매출 합계 (codes 에 있는 업종만)
    @Query("""
            select new com.team.bizradar.dto.AreaDto(
                a.areaCode, a.areaName, a.areaTypeName, a.districtName, a.dongName,
                a.latitude, a.longitude, a.areaSize, sum(st.similarStoreCount), sum(s.salesAmount))
            from CommercialAreaEntity a
            left join AreaStoreStatEntity st
                on st.areaCode = a.areaCode and st.quarter = :quarter and st.industryCode in :codes
            left join AreaSalesStatEntity s
                on s.areaCode = st.areaCode and s.quarter = st.quarter and s.industryCode = st.industryCode
            group by a.areaCode, a.areaName, a.areaTypeName, a.districtName, a.dongName,
                a.latitude, a.longitude, a.areaSize
            order by a.districtName, a.areaName
            """)
    List<AreaDto> findAllWithStats(String quarter, List<String> codes);
}
