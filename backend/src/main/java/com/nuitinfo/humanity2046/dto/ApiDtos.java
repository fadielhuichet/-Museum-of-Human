package com.nuitinfo.humanity2046.dto;

import com.nuitinfo.humanity2046.domain.EraType;
import com.nuitinfo.humanity2046.domain.Role;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;

public final class ApiDtos {

    private ApiDtos() {}

    public record RegisterRequest(
        @NotBlank @Email String email,
        @NotBlank @Size(min = 6, max = 100) String password,
        @NotBlank @Size(min = 2, max = 60) String displayName
    ) {}

    public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password
    ) {}

    public record AuthResponse(
        String token,
        UserSummary user
    ) {}

    public record UserSummary(
        Long id,
        String email,
        String displayName,
        Role role,
        Instant createdAt
    ) {}

    public record CuratorAskRequest(
        @NotBlank @Size(max = 500) String question,
        String currentRoomSlug,
        String currentInventionSlug
    ) {}

    public record CuratorCitation(
        String title,
        String slug,
        int year,
        EraType eraType,
        String exhibitionTitle
    ) {}

    public record CuratorAskResponse(
        String answer,
        String mode,
        String modeNotice,
        List<CuratorCitation> citations,
        List<String> suggestedFollowUps
    ) {}

    public record QuizSubmissionRequest(
        @NotEmpty List<Integer> selectedIndices
    ) {}

    public record QuizAnswerFeedback(
        Long questionId,
        int selectedIndex,
        int correctIndex,
        boolean correct,
        String explanation
    ) {}

    public record QuizSubmissionResponse(
        int score,
        int totalQuestions,
        int percentage,
        List<QuizAnswerFeedback> feedback,
        List<String> newlyEarnedBadges
    ) {}

    public record PassportSyncRequest(
        List<Long> visitedInventionIds,
        List<Long> visitedExhibitionIds,
        List<Long> favoriteInventionIds
    ) {}

    public record PassportSummaryResponse(
        UserSummary user,
        int totalInventions,
        int visitedInventionsCount,
        int totalExhibitions,
        int visitedExhibitionsCount,
        int favoritesCount,
        List<Long> visitedInventionIds,
        List<Long> visitedExhibitionIds,
        List<Long> favoriteInventionIds,
        List<EarnedBadgeDto> earnedBadges,
        List<InventionCardDto> recommendedInventions,
        int quizzesCompleted,
        String explorerTitle
    ) {}

    public record EarnedBadgeDto(
        String code,
        String title,
        String description,
        String iconKey,
        String accentColor,
        boolean earned,
        Instant earnedAt
    ) {}

    public record InventionCardDto(
        Long id,
        String slug,
        String title,
        int discoveryYear,
        EraType eraType,
        String summary,
        String imageUrl,
        String exhibitionSlug,
        String exhibitionTitle,
        String categoryName,
        String accentColor
    ) {}

    public record TimeCapsuleCreateRequest(
        @NotBlank @Size(min = 2, max = 60) String authorAlias,
        @NotBlank @Size(min = 2, max = 60) String focusTheme,
        @NotBlank @Size(min = 10, max = 800) String message
    ) {}

    public record AdminExhibitionRequest(
        @NotBlank String slug,
        @NotBlank String title,
        @NotBlank String subtitle,
        @NotBlank String atmosphereSummary,
        @NotBlank String themeColor,
        @NotBlank String visualMotif,
        @NotBlank String heroImageUrl,
        @Min(1) int displayOrder,
        boolean featured,
        @NotNull Long categoryId
    ) {}

    public record AdminInventionRequest(
        @NotBlank String slug,
        @NotBlank String title,
        @Min(2006) @Max(2046) int discoveryYear,
        @NotNull EraType eraType,
        @NotNull Long exhibitionId,
        @NotNull Long categoryId,
        @NotBlank String summary,
        @NotBlank String problemSolved,
        @NotBlank String howItWorks,
        @NotBlank String humanImpact,
        @NotBlank String ethicsChallenges,
        @NotBlank String story2046,
        @NotBlank String imageUrl,
        boolean featured
    ) {}

    public record AdminCategoryRequest(
        @NotBlank String slug,
        @NotBlank String name,
        @NotBlank String description,
        @NotBlank String accentColor,
        @NotBlank String iconKey
    ) {}

    public record AdminQuizRequest(
        @NotBlank String slug,
        @NotBlank String title,
        @NotBlank String description,
        @NotBlank String difficulty,
        Long exhibitionId
    ) {}

    public record AdminUserRoleRequest(
        @NotNull Role role
    ) {}

    public record AdminStatsResponse(
        long totalUsers,
        long totalExhibitions,
        long totalInventions,
        long historicalInventions,
        long fictionalInventions,
        long totalTimelineEvents,
        long totalQuizzes,
        long totalQuizAttempts,
        long totalVisitedEvents,
        long totalFavorites,
        long totalTimeCapsuleMessages
    ) {}
}
