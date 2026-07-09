package com.tutoring.studentportal;

import com.tutoring.auth.dto.AuthDtos.StudentSummary;
import com.tutoring.studentportal.dto.StudentPortalDtos.MyAssignmentDetail;
import com.tutoring.studentportal.dto.StudentPortalDtos.MyAssignmentSummary;
import com.tutoring.studentportal.dto.StudentPortalDtos.SubmitRequest;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/student")
public class StudentPortalController {

    private final StudentPortalService studentPortalService;

    public StudentPortalController(StudentPortalService studentPortalService) {
        this.studentPortalService = studentPortalService;
    }

    @GetMapping("/me")
    public StudentSummary me(@AuthenticationPrincipal Jwt jwt) {
        return studentPortalService.me(studentId(jwt));
    }

    @GetMapping("/assignments")
    public List<MyAssignmentSummary> myAssignments(@AuthenticationPrincipal Jwt jwt) {
        return studentPortalService.myAssignments(studentId(jwt));
    }

    @GetMapping("/assignments/{id}")
    public MyAssignmentDetail myAssignment(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id) {
        return studentPortalService.myAssignment(studentId(jwt), id);
    }

    @PostMapping("/assignments/{id}/submit")
    public MyAssignmentDetail submit(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody SubmitRequest request) {
        return studentPortalService.submit(studentId(jwt), id, request.answers());
    }

    private Long studentId(Jwt jwt) {
        return Long.parseLong(jwt.getSubject());
    }
}
