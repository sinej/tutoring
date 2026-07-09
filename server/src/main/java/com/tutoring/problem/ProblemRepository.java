package com.tutoring.problem;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProblemRepository extends JpaRepository<Problem, Long> {

    List<Problem> findAllByTeacherIdOrderByCreatedAtAsc(Long teacherId);

    Optional<Problem> findByIdAndTeacherId(Long id, Long teacherId);

    long countByTeacherIdAndIdIn(Long teacherId, List<Long> ids);
}
