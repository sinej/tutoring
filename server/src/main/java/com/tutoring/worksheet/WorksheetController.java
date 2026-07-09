package com.tutoring.worksheet;

import com.tutoring.worksheet.dto.WorksheetDtos.AssignRequest;
import com.tutoring.worksheet.dto.WorksheetDtos.AssignmentResponse;
import com.tutoring.worksheet.dto.WorksheetDtos.WorksheetRequest;
import com.tutoring.worksheet.dto.WorksheetDtos.WorksheetResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/worksheets")
public class WorksheetController {

    private final WorksheetService worksheetService;

    public WorksheetController(WorksheetService worksheetService) {
        this.worksheetService = worksheetService;
    }

    @GetMapping
    public List<WorksheetResponse> list(@AuthenticationPrincipal Jwt jwt) {
        return worksheetService.list(teacherId(jwt));
    }

    @GetMapping("/{id}")
    public WorksheetResponse get(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return worksheetService.get(teacherId(jwt), id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WorksheetResponse create(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody WorksheetRequest request) {
        return worksheetService.create(teacherId(jwt), request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        worksheetService.delete(teacherId(jwt), id);
    }

    @PostMapping("/{id}/assignments")
    @ResponseStatus(HttpStatus.CREATED)
    public List<AssignmentResponse> assign(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody AssignRequest request) {
        return worksheetService.assign(teacherId(jwt), id, request.studentIds());
    }

    private Long teacherId(Jwt jwt) {
        return Long.parseLong(jwt.getSubject());
    }
}
