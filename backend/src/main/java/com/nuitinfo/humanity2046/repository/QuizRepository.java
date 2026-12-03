package com.nuitinfo.humanity2046.repository;

import com.nuitinfo.humanity2046.domain.Quiz;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuizRepository extends JpaRepository<Quiz, Long> {
    Optional<Quiz> findBySlug(String slug);
    List<Quiz> findByExhibitionSlug(String exhibitionSlug);
}
