package com.nuitinfo.humanity2046.repository;

import com.nuitinfo.humanity2046.domain.Badge;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BadgeRepository extends JpaRepository<Badge, Long> {
    Optional<Badge> findByCode(String code);
}
