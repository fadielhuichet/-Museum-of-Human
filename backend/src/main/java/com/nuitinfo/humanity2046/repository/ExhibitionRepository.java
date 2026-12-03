package com.nuitinfo.humanity2046.repository;

import com.nuitinfo.humanity2046.domain.Exhibition;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExhibitionRepository extends JpaRepository<Exhibition, Long> {
    Optional<Exhibition> findBySlug(String slug);
    List<Exhibition> findAllByOrderByDisplayOrderAsc();
}
