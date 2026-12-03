package com.nuitinfo.humanity2046.repository;

import com.nuitinfo.humanity2046.domain.FutureScenario;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FutureScenarioRepository extends JpaRepository<FutureScenario, Long> {
    Optional<FutureScenario> findBySlug(String slug);
}
