package com.jeemock.jee_mock.repository;

import com.jeemock.jee_mock.entity.Attempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AttemptRepository extends JpaRepository<Attempt, Long> {
    Optional<Attempt> findFirstBySubmittedAtIsNullOrderByStartedAtDesc();
}
