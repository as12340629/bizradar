package com.team.bizradar.repository;

import com.team.bizradar.entity.AreaPopulationStatEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AreaPopulationStatRepository extends JpaRepository<AreaPopulationStatEntity, Long> {
    Optional<AreaPopulationStatEntity> findByQuarterAndAreaCode(String quarter, String areaCode);
}
