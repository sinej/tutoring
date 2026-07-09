package com.tutoring.worksheet;

import com.tutoring.worksheet.dto.WorksheetDtos.AssignmentResponse;
import com.tutoring.worksheet.dto.WorksheetDtos.GradeRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

    private final WorksheetService worksheetService;

    public AssignmentController(WorksheetService worksheetService) {
        this.worksheetService = worksheetService;
    }

    @GetMapping
    public List<AssignmentResponse> list(@AuthenticationPrincipal Jwt jwt) {
        return worksheetService.listAssignments(teacherId(jwt));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unassign(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        worksheetService.unassign(teacherId(jwt), id);
    }

    @PutMapping("/{id}/grade")
    public AssignmentResponse grade(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody GradeRequest request) {
        return worksheetService.grade(teacherId(jwt), id, request.results());
    }

    private Long teacherId(Jwt jwt) {
        return Long.parseLong(jwt.getSubject());
    }
}
