package com.tutoring.student;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {

    List<Student> findAllByTeacherIdOrderByCreatedAtAsc(Long teacherId);

    Optional<Student> findByIdAndTeacherId(Long id, Long teacherId);

    List<Student> findAllByTeacherIdAndIdIn(Long teacherId, List<Long> ids);

    Optional<Student> findByUsername(String username);

    boolean existsByUsername(String username);
}
