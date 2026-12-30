package com.team.bizradar.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

// 조회 전용. 지금 화면에 필요한 컬럼만 매핑했다. (전체 컬럼은 schema.sql 참고)
@Entity
@Getter
@NoArgsConstructor
@Table(name = "area_store_stats")
public class AreaStoreStatEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String quarter;
    private String areaCode;
    private String industryCode;
    private String industryName;
    private Integer similarStoreCount;
    private Integer franchiseCount;
    private Integer openCount;
    private Integer closeCount;
    private Double openRate;
    private Double closeRate;
}
