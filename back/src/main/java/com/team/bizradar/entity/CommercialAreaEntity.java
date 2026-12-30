package com.team.bizradar.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

// 상권 마스터
@Entity
@Getter
@NoArgsConstructor
@Table(name = "commercial_areas")
public class CommercialAreaEntity {
    @Id
    private String areaCode;
    private String areaName;
    private String areaTypeCode;
    private String areaTypeName;
    private String districtCode;
    private String districtName;
    private String dongCode;
    private String dongName;
    private double latitude;
    private double longitude;
    private Long areaSize;
}
