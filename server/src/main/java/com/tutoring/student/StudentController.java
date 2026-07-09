package com.tutoring.student;

import com.tutoring.student.dto.StudentDtos.StudentAccountRequest;
import com.tutoring.student.dto.StudentDtos.StudentRequest;
import com.tutoring.student.dto.StudentDtos.StudentResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    public List<StudentResponse> list(@AuthenticationPrincipal Jwt jwt) {
        return studentService.list(teacherId(jwt));
    }

    @GetMapping("/{id}")
    public StudentResponse get(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return studentService.get(teacherId(jwt), id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StudentResponse create(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody StudentRequest request) {
        return studentService.create(teacherId(jwt), request);
    }

    @PutMapping("/{id}")
    public StudentResponse update(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody StudentRequest request) {
        return studentService.update(teacherId(jwt), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        studentService.delete(teacherId(jwt), id);
    }

    @PostMapping("/{id}/account")
    public StudentResponse issueAccount(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody StudentAccountRequest request) {
        return studentService.issueAccount(teacherId(jwt), id, request);
    }

    private Long teacherId(Jwt jwt) {
        return Long.parseLong(jwt.getSubject());
    }
}
