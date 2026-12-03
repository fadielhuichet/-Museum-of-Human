package com.nuitinfo.humanity2046.repository;

import com.nuitinfo.humanity2046.domain.VisitorActivity;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VisitorActivityRepository extends JpaRepository<VisitorActivity, Long> {
    List<VisitorActivity> findByUserIdOrderByUpdatedAtDesc(Long userId);
    Optional<VisitorActivity> findByUserIdAndInventionId(Long userId, Long inventionId);
    Optional<VisitorActivity> findByUserIdAndExhibitionIdAndInventionIsNull(Long userId, Long exhibitionId);
    long countByVisitedTrue();
    long countByFavoriteTrue();
}
