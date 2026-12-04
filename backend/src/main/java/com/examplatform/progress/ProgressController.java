package com.examplatform.progress;

import com.examplatform.auth.CurrentUserService;
import com.examplatform.auth.dto.AuthResponse;
import com.examplatform.user.User;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {
    private final CurrentUserService currentUserService;
    private final StreakService streakService;
    private final ProgressService progressService;
    private final PointsService pointsService;

    public ProgressController(CurrentUserService currentUserService, StreakService streakService, ProgressService progressService, PointsService pointsService) {
        this.currentUserService = currentUserService;
        this.streakService = streakService;
        this.progressService = progressService;
        this.pointsService = pointsService;
    }

    @GetMapping("/dashboard")
    public StreakDashboardResponse dashboard() {
        return StreakDashboardResponse.from(currentUserService.getCurrentUser());
    }

    @GetMapping("/analytics")
    public ProgressAnalyticsResponse analytics(
            @RequestParam(required = false) Integer unitNumber,
            @RequestParam(defaultValue = "all") String range) {
        if (unitNumber != null && (unitNumber < 1 || unitNumber > 10)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unit number must be between 1 and 10");
        }
        if (!range.equals("week") && !range.equals("month") && !range.equals("all")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Range must be week, month, or all");
        }
        return progressService.getAnalytics(currentUserService.getCurrentUser(), unitNumber, range);
    }

    @GetMapping("/points")
    public PointsResponse points() {
        return pointsService.getPoints(currentUserService.getCurrentUser());
    }

    @GetMapping("/history")
    public List<ProgressRecordResponse> history() {
        return progressService.getProgressHistory(currentUserService.getCurrentUser());
    }

    @PostMapping("/activity")
    public ResponseEntity<AuthResponse> recordActivity() {
        User user = currentUserService.getCurrentUser();
        streakService.recordActivity(user);
        return ResponseEntity.ok(AuthResponse.from(user));
    }

    @PostMapping("/save")
    @ResponseStatus(HttpStatus.CREATED)
    public ProgressSaveResponse saveProgress(@Valid @RequestBody ProgressSaveRequest request) {
        return progressService.saveProgress(currentUserService.getCurrentUser(), request);
    }
}
