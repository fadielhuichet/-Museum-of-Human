package com.nuitinfo.humanity2046.controller;

import com.nuitinfo.humanity2046.domain.*;
import com.nuitinfo.humanity2046.dto.ApiDtos.*;
import com.nuitinfo.humanity2046.repository.QuizAttemptRepository;
import com.nuitinfo.humanity2046.repository.QuizRepository;
import com.nuitinfo.humanity2046.service.PassportService;
import jakarta.validation.Valid;
import java.util.ArrayList;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class PassportController {

    private final PassportService passportService;
    private final QuizRepository quizRepo;
    private final QuizAttemptRepository attemptRepo;

    public PassportController(
        PassportService passportService,
        QuizRepository quizRepo,
        QuizAttemptRepository attemptRepo
    ) {
        this.passportService = passportService;
        this.quizRepo = quizRepo;
        this.attemptRepo = attemptRepo;
    }

    @GetMapping("/passport")
    public PassportSummaryResponse getPassport(@AuthenticationPrincipal UserAccount user) {
        return passportService.getPassport(requireUser(user));
    }

    @PostMapping("/passport/visit/invention/{inventionId}")
    public PassportSummaryResponse markInventionVisited(
        @AuthenticationPrincipal UserAccount user,
        @PathVariable Long inventionId
    ) {
        return passportService.recordInventionVisit(requireUser(user), inventionId);
    }

    @PostMapping("/passport/visit/exhibition/{exhibitionId}")
    public PassportSummaryResponse markExhibitionVisited(
        @AuthenticationPrincipal UserAccount user,
        @PathVariable Long exhibitionId
    ) {
        return passportService.recordExhibitionVisit(requireUser(user), exhibitionId);
    }

    @PostMapping("/passport/favorite/{inventionId}")
    public PassportSummaryResponse toggleFavorite(
        @AuthenticationPrincipal UserAccount user,
        @PathVariable Long inventionId
    ) {
        return passportService.toggleFavorite(requireUser(user), inventionId);
    }

    @PostMapping("/passport/sync")
    public PassportSummaryResponse syncGuestPassport(
        @AuthenticationPrincipal UserAccount user,
        @RequestBody PassportSyncRequest req
    ) {
        return passportService.syncGuestPassport(requireUser(user), req);
    }

    @PostMapping("/quizzes/{slug}/submit")
    public QuizSubmissionResponse submitQuiz(
        @AuthenticationPrincipal UserAccount user,
        @PathVariable String slug,
        @Valid @RequestBody QuizSubmissionRequest req
    ) {
        UserAccount visitor = requireUser(user);
        Quiz quiz = quizRepo.findBySlug(slug)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quiz not found."));

        List<QuizQuestion> questions = quiz.getQuestions();
        if (req.selectedIndices().size() != questions.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please answer every question.");
        }

        int score = 0;
        List<QuizAnswerFeedback> feedback = new ArrayList<>();
        for (int i = 0; i < questions.size(); i++) {
            QuizQuestion q = questions.get(i);
            int chosen = req.selectedIndices().get(i);
            boolean correct = chosen == q.getCorrectIndex();
            if (correct) score++;
            feedback.add(new QuizAnswerFeedback(q.getId(), chosen, q.getCorrectIndex(), correct, q.getExplanation()));
        }

        QuizAttempt attempt = new QuizAttempt();
        attempt.setUser(visitor);
        attempt.setQuiz(quiz);
        attempt.setScore(score);
        attempt.setTotalQuestions(questions.size());
        attemptRepo.save(attempt);

        List<String> newBadges = passportService.evaluateBadges(visitor);
        int pct = questions.isEmpty() ? 0 : Math.round((score * 100f) / questions.size());
        return new QuizSubmissionResponse(score, questions.size(), pct, feedback, newBadges);
    }

    private UserAccount requireUser(UserAccount user) {
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required.");
        }
        return user;
    }
}
