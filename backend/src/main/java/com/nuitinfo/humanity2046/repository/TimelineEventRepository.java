package com.nuitinfo.humanity2046.repository;

import com.nuitinfo.humanity2046.domain.TimelineEvent;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TimelineEventRepository extends JpaRepository<TimelineEvent, Long> {
    List<TimelineEvent> findAllByOrderByYearAsc();
    List<TimelineEvent> findByCategorySlugOrderByYearAsc(String categorySlug);
}
