package com.nuitinfo.humanity2046.repository;

import com.nuitinfo.humanity2046.domain.TimeCapsuleMessage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TimeCapsuleMessageRepository extends JpaRepository<TimeCapsuleMessage, Long> {
    List<TimeCapsuleMessage> findAllByOrderByFeaturedDescCreatedAtDesc();
}
