package com.tutoring.student;

import com.tutoring.common.DuplicateUsernameException;
import com.tutoring.common.NotFoundException;
import com.tutoring.student.dto.StudentDtos.StudentAccountRequest;
import com.tutoring.student.dto.StudentDtos.StudentRequest;
import com.tutoring.student.dto.StudentDtos.StudentResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class StudentService {

    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentService(StudentRepository studentRepository, PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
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

    /** 학생용 앱 로그인 계정 발급/재설정. */
    public StudentResponse issueAccount(Long teacherId, Long id, StudentAccountRequest request) {
        Student student = getOwned(teacherId, id);
        boolean usernameTaken = studentRepository.findByUsername(request.username())
                .filter(other -> !other.getId().equals(student.getId()))
                .isPresent();
        if (usernameTaken) {
            throw new DuplicateUsernameException();
        }
        student.issueAccount(request.username(), passwordEncoder.encode(request.password()));
        return StudentResponse.from(student);
    }

    private Student getOwned(Long teacherId, Long id) {
        return studentRepository.findByIdAndTeacherId(id, teacherId)
                .orElseThrow(() -> new NotFoundException("학생을 찾을 수 없습니다."));
    }
}
