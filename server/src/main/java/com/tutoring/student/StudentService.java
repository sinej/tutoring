package com.tutoring.student;

import com.tutoring.common.NotFoundException;
import com.tutoring.student.dto.StudentDtos.StudentRequest;
import com.tutoring.student.dto.StudentDtos.StudentResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> list(Long teacherId) {
        return studentRepository.findAllByTeacherIdOrderByCreatedAtAsc(teacherId).stream()
                .map(StudentResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public StudentResponse get(Long teacherId, Long id) {
        return StudentResponse.from(getOwned(teacherId, id));
    }

    public StudentResponse create(Long teacherId, StudentRequest request) {
        Student student = studentRepository.save(new Student(
                teacherId,
                request.name().trim(),
                request.grade(),
                request.school(),
                request.phone(),
                request.memo()));
        return StudentResponse.from(student);
    }

    public StudentResponse update(Long teacherId, Long id, StudentRequest request) {
        Student student = getOwned(teacherId, id);
        student.update(
                request.name().trim(),
                request.grade(),
                request.school(),
                request.phone(),
                request.memo());
        return StudentResponse.from(student);
    }

    public void delete(Long teacherId, Long id) {
        studentRepository.delete(getOwned(teacherId, id));
    }

    private Student getOwned(Long teacherId, Long id) {
        return studentRepository.findByIdAndTeacherId(id, teacherId)
                .orElseThrow(() -> new NotFoundException("학생을 찾을 수 없습니다."));
    }
}
