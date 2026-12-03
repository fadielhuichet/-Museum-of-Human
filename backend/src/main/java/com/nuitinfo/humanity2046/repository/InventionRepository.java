package com.nuitinfo.humanity2046.repository;

import com.nuitinfo.humanity2046.domain.EraType;
import com.nuitinfo.humanity2046.domain.Invention;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InventionRepository extends JpaRepository<Invention, Long> {
    Optional<Invention> findBySlug(String slug);
    List<Invention> findByExhibitionSlugOrderByDiscoveryYearAsc(String exhibitionSlug);
    List<Invention> findByCategorySlugOrderByDiscoveryYearAsc(String categorySlug);
    List<Invention> findByEraTypeOrderByDiscoveryYearAsc(EraType eraType);
    List<Invention> findAllByOrderByDiscoveryYearAsc();
    List<Invention> findByFeaturedTrueOrderByDiscoveryYearAsc();
}
