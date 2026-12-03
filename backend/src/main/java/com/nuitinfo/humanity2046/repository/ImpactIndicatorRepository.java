package com.nuitinfo.humanity2046.repository;

import com.nuitinfo.humanity2046.domain.ImpactIndicator;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ImpactIndicatorRepository extends JpaRepository<ImpactIndicator, Long> {
    List<ImpactIndicator> findAllByOrderByDomainAscYearAsc();
    List<ImpactIndicator> findByDomainIgnoreCaseOrderByYearAsc(String domain);
}
