package com.nuitinfo.humanity2046.service;

import com.nuitinfo.humanity2046.domain.*;
import com.nuitinfo.humanity2046.dto.ApiDtos.*;
import com.nuitinfo.humanity2046.repository.*;
import java.time.Instant;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PassportService {

    private final VisitorActivityRepository activityRepo;
    private final InventionRepository inventionRepo;
    private final ExhibitionRepository exhibitionRepo;
    private final BadgeRepository badgeRepo;
    private final UserBadgeRepository userBadgeRepo;
    private final QuizAttemptRepository attemptRepo;
    private final AuthService authService;

    public PassportService(
        VisitorActivityRepository activityRepo,
        InventionRepository inventionRepo,
        ExhibitionRepository exhibitionRepo,
        BadgeRepository badgeRepo,
        UserBadgeRepository userBadgeRepo,
        QuizAttemptRepository attemptRepo,
        AuthService authService
    ) {
        this.activityRepo = activityRepo;
        this.inventionRepo = inventionRepo;
        this.exhibitionRepo = exhibitionRepo;
        this.badgeRepo = badgeRepo;
        this.userBadgeRepo = userBadgeRepo;
        this.attemptRepo = attemptRepo;
        this.authService = authService;
    }

    @Transactional
    public PassportSummaryResponse getPassport(UserAccount user) {
        evaluateBadges(user);
        List<VisitorActivity> activities = activityRepo.findByUserIdOrderByUpdatedAtDesc(user.getId());
        List<Invention> allInventions = inventionRepo.findAllByOrderByDiscoveryYearAsc();
        List<Exhibition> allExhibitions = exhibitionRepo.findAllByOrderByDisplayOrderAsc();

        Set<Long> visitedInventionIds = new LinkedHashSet<>();
        Set<Long> favoriteInventionIds = new LinkedHashSet<>();
        Set<Long> visitedExhibitionIds = new LinkedHashSet<>();

        for (VisitorActivity act : activities) {
            if (act.getInvention() != null) {
                if (act.isVisited()) visitedInventionIds.add(act.getInvention().getId());
                if (act.isFavorite()) favoriteInventionIds.add(act.getInvention().getId());
            } else if (act.getExhibition() != null && act.isVisited()) {
                visitedExhibitionIds.add(act.getExhibition().getId());
            }
        }

        Map<Long, Instant> earnedMap = new HashMap<>();
        for (UserBadge ub : userBadgeRepo.findByUserIdOrderByEarnedAtDesc(user.getId())) {
            earnedMap.put(ub.getBadge().getId(), ub.getEarnedAt());
        }

        List<EarnedBadgeDto> badges = badgeRepo.findAll().stream()
            .map(b -> new EarnedBadgeDto(
                b.getCode(),
                b.getTitle(),
                b.getDescription(),
                b.getIconKey(),
                b.getAccentColor(),
                earnedMap.containsKey(b.getId()),
                earnedMap.get(b.getId())
            ))
            .toList();

        List<InventionCardDto> recommended = computeRecommendations(allInventions, visitedInventionIds, favoriteInventionIds);
        int quizzesCompleted = attemptRepo.findByUserIdOrderByCompletedAtDesc(user.getId()).size();

        return new PassportSummaryResponse(
            authService.toSummary(user),
            allInventions.size(),
            visitedInventionIds.size(),
            allExhibitions.size(),
            visitedExhibitionIds.size(),
            favoriteInventionIds.size(),
            new ArrayList<>(visitedInventionIds),
            new ArrayList<>(visitedExhibitionIds),
            new ArrayList<>(favoriteInventionIds),
            badges,
            recommended,
            quizzesCompleted,
            resolveExplorerTitle(visitedInventionIds.size(), visitedExhibitionIds.size(), quizzesCompleted)
        );
    }

    @Transactional
    public PassportSummaryResponse recordInventionVisit(UserAccount user, Long inventionId) {
        Invention invention = inventionRepo.findById(inventionId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invention not found."));
        VisitorActivity act = activityRepo.findByUserIdAndInventionId(user.getId(), inventionId)
            .orElseGet(() -> {
                VisitorActivity created = new VisitorActivity();
                created.setUser(user);
                created.setInvention(invention);
                created.setExhibition(invention.getExhibition());
                return created;
            });
        act.setVisited(true);
        act.setUpdatedAt(Instant.now());
        activityRepo.save(act);

        markExhibitionVisitedInternal(user, invention.getExhibition());
        return getPassport(user);
    }

    @Transactional
    public PassportSummaryResponse toggleFavorite(UserAccount user, Long inventionId) {
        Invention invention = inventionRepo.findById(inventionId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invention not found."));
        VisitorActivity act = activityRepo.findByUserIdAndInventionId(user.getId(), inventionId)
            .orElseGet(() -> {
                VisitorActivity created = new VisitorActivity();
                created.setUser(user);
                created.setInvention(invention);
                created.setExhibition(invention.getExhibition());
                return created;
            });
        act.setFavorite(!act.isFavorite());
        act.setUpdatedAt(Instant.now());
        activityRepo.save(act);
        return getPassport(user);
    }

    @Transactional
    public PassportSummaryResponse recordExhibitionVisit(UserAccount user, Long exhibitionId) {
        Exhibition exhibition = exhibitionRepo.findById(exhibitionId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Exhibition not found."));
        markExhibitionVisitedInternal(user, exhibition);
        return getPassport(user);
    }

    @Transactional
    public PassportSummaryResponse syncGuestPassport(UserAccount user, PassportSyncRequest req) {
        if (req.visitedExhibitionIds() != null) {
            for (Long exId : req.visitedExhibitionIds()) {
                exhibitionRepo.findById(exId).ifPresent(ex -> markExhibitionVisitedInternal(user, ex));
            }
        }
        if (req.visitedInventionIds() != null) {
            for (Long invId : req.visitedInventionIds()) {
                inventionRepo.findById(invId).ifPresent(inv -> {
                    VisitorActivity act = activityRepo.findByUserIdAndInventionId(user.getId(), invId)
                        .orElseGet(() -> {
                            VisitorActivity a = new VisitorActivity();
                            a.setUser(user);
                            a.setInvention(inv);
                            a.setExhibition(inv.getExhibition());
                            return a;
                        });
                    act.setVisited(true);
                    act.setUpdatedAt(Instant.now());
                    activityRepo.save(act);
                });
            }
        }
        if (req.favoriteInventionIds() != null) {
            for (Long invId : req.favoriteInventionIds()) {
                inventionRepo.findById(invId).ifPresent(inv -> {
                    VisitorActivity act = activityRepo.findByUserIdAndInventionId(user.getId(), invId)
                        .orElseGet(() -> {
                            VisitorActivity a = new VisitorActivity();
                            a.setUser(user);
                            a.setInvention(inv);
                            a.setExhibition(inv.getExhibition());
                            return a;
                        });
                    act.setFavorite(true);
                    act.setUpdatedAt(Instant.now());
                    activityRepo.save(act);
                });
            }
        }
        return getPassport(user);
    }

    @Transactional
    public List<String> evaluateBadges(UserAccount user) {
        List<VisitorActivity> acts = activityRepo.findByUserIdOrderByUpdatedAtDesc(user.getId());
        long visitedInvs = acts.stream().filter(a -> a.getInvention() != null && a.isVisited()).count();
        long visitedRooms = acts.stream().filter(a -> a.getInvention() == null && a.getExhibition() != null && a.isVisited()).count();
        long favorites = acts.stream().filter(a -> a.getInvention() != null && a.isFavorite()).count();
        boolean visitedHistory = acts.stream().anyMatch(a -> a.getInvention() != null && a.isVisited() && a.getInvention().getEraType() == EraType.HISTORICAL_FACT);
        boolean visitedFuture = acts.stream().anyMatch(a -> a.getInvention() != null && a.isVisited() && a.getInvention().getEraType() == EraType.FICTIONAL_FUTURE);
        List<QuizAttempt> attempts = attemptRepo.findByUserIdOrderByCompletedAtDesc(user.getId());

        List<String> newlyAwarded = new ArrayList<>();
        if (visitedInvs >= 1) awardIfMissing(user, "FIRST_DISCOVERY", newlyAwarded);
        if (visitedHistory && visitedFuture) awardIfMissing(user, "TIME_TRAVELER", newlyAwarded);
        if (visitedRooms >= 4) awardIfMissing(user, "GALLERY_VOYAGER", newlyAwarded);
        if (visitedRooms >= 8) awardIfMissing(user, "GRAND_CURATOR", newlyAwarded);
        if (favorites >= 3) awardIfMissing(user, "MEMORY_KEEPER", newlyAwarded);
        if (!attempts.isEmpty()) awardIfMissing(user, "FUTURE_SCHOLAR", newlyAwarded);
        return newlyAwarded;
    }

    private void awardIfMissing(UserAccount user, String code, List<String> newlyAwarded) {
        badgeRepo.findByCode(code).ifPresent(badge -> {
            if (!userBadgeRepo.existsByUserIdAndBadgeId(user.getId(), badge.getId())) {
                UserBadge ub = new UserBadge();
                ub.setUser(user);
                ub.setBadge(badge);
                userBadgeRepo.save(ub);
                newlyAwarded.add(badge.getTitle());
            }
        });
    }

    private void markExhibitionVisitedInternal(UserAccount user, Exhibition exhibition) {
        VisitorActivity roomAct = activityRepo
            .findByUserIdAndExhibitionIdAndInventionIsNull(user.getId(), exhibition.getId())
            .orElseGet(() -> {
                VisitorActivity created = new VisitorActivity();
                created.setUser(user);
                created.setExhibition(exhibition);
                return created;
            });
        roomAct.setVisited(true);
        roomAct.setUpdatedAt(Instant.now());
        activityRepo.save(roomAct);
    }

    private List<InventionCardDto> computeRecommendations(
        List<Invention> all,
        Set<Long> visitedIds,
        Set<Long> favoriteIds
    ) {
        Set<String> preferredCategories = new HashSet<>();
        for (Invention inv : all) {
            if (favoriteIds.contains(inv.getId()) || visitedIds.contains(inv.getId())) {
                preferredCategories.add(inv.getCategory().getSlug());
            }
        }
        return all.stream()
            .filter(inv -> !visitedIds.contains(inv.getId()))
            .sorted((a, b) -> {
                boolean aPref = preferredCategories.contains(a.getCategory().getSlug());
                boolean bPref = preferredCategories.contains(b.getCategory().getSlug());
                if (aPref != bPref) return aPref ? -1 : 1;
                return Boolean.compare(b.isFeatured(), a.isFeatured());
            })
            .limit(4)
            .map(inv -> new InventionCardDto(
                inv.getId(),
                inv.getSlug(),
                inv.getTitle(),
                inv.getDiscoveryYear(),
                inv.getEraType(),
                inv.getSummary(),
                inv.getImageUrl(),
                inv.getExhibition().getSlug(),
                inv.getExhibition().getTitle(),
                inv.getCategory().getName(),
                inv.getCategory().getAccentColor()
            ))
            .toList();
    }

    private String resolveExplorerTitle(int visitedInvs, int visitedRooms, int quizzes) {
        if (visitedRooms >= 8 && quizzes >= 2) return "2046 Archivist Laureate";
        if (visitedInvs >= 8 || visitedRooms >= 5) return "Chronicle Navigator";
        if (visitedInvs >= 3) return "Temporal Explorer";
        return "Time Portal Initiate";
    }
}
