package com.tutoring.worksheet;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorksheetRepository extends JpaRepository<Worksheet, Long> {

    List<Worksheet> findAllByTeacherIdOrderByCreatedAtAsc(Long teacherId);

    Optional<Worksheet> findByIdAndTeacherId(Long id, Long teacherId);
}
