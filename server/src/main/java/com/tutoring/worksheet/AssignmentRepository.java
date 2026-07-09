package com.tutoring.worksheet;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {

    List<Assignment> findAllByWorksheetId(Long worksheetId);

    List<Assignment> findAllByStudentIdOrderByAssignedAtDesc(Long studentId);

    Optional<Assignment> findByIdAndStudentId(Long id, Long studentId);

    @Query("""
            select a from Assignment a
            where a.worksheetId in (select w.id from Worksheet w where w.teacherId = :teacherId)
            order by a.assignedAt asc
            """)
    List<Assignment> findAllByTeacherId(@Param("teacherId") Long teacherId);

    @Query("""
            select a from Assignment a
            where a.id = :id
              and a.worksheetId in (select w.id from Worksheet w where w.teacherId = :teacherId)
            """)
    Optional<Assignment> findByIdAndTeacherId(@Param("id") Long id, @Param("teacherId") Long teacherId);
}
