package com.nuitinfo.humanity2046.controller;

import com.nuitinfo.humanity2046.domain.*;
import com.nuitinfo.humanity2046.dto.ApiDtos.*;
import com.nuitinfo.humanity2046.repository.*;
import com.nuitinfo.humanity2046.service.AuthService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserAccountRepository userRepo;
    private final CategoryRepository categoryRepo;
    private final ExhibitionRepository exhibitionRepo;
    private final InventionRepository inventionRepo;
    private final TimelineEventRepository timelineRepo;
    private final QuizRepository quizRepo;
    private final QuizAttemptRepository attemptRepo;
    private final VisitorActivityRepository activityRepo;
    private final TimeCapsuleMessageRepository capsuleRepo;
    private final AuthService authService;

    public AdminController(
        UserAccountRepository userRepo,
        CategoryRepository categoryRepo,
        ExhibitionRepository exhibitionRepo,
        InventionRepository inventionRepo,
        TimelineEventRepository timelineRepo,
        QuizRepository quizRepo,
        QuizAttemptRepository attemptRepo,
        VisitorActivityRepository activityRepo,
        TimeCapsuleMessageRepository capsuleRepo,
        AuthService authService
    ) {
        this.userRepo = userRepo;
        this.categoryRepo = categoryRepo;
        this.exhibitionRepo = exhibitionRepo;
        this.inventionRepo = inventionRepo;
        this.timelineRepo = timelineRepo;
        this.quizRepo = quizRepo;
        this.attemptRepo = attemptRepo;
        this.activityRepo = activityRepo;
        this.capsuleRepo = capsuleRepo;
        this.authService = authService;
    }

    @GetMapping("/stats")
    public AdminStatsResponse stats() {
        return new AdminStatsResponse(
            userRepo.count(),
            exhibitionRepo.count(),
            inventionRepo.count(),
            inventionRepo.findByEraTypeOrderByDiscoveryYearAsc(EraType.HISTORICAL_FACT).size(),
            inventionRepo.findByEraTypeOrderByDiscoveryYearAsc(EraType.FICTIONAL_FUTURE).size(),
            timelineRepo.count(),
            quizRepo.count(),
            attemptRepo.count(),
            activityRepo.countByVisitedTrue(),
            activityRepo.countByFavoriteTrue(),
            capsuleRepo.count()
        );
    }

    @GetMapping("/users")
    public List<UserSummary> users() {
        return userRepo.findAll().stream().map(authService::toSummary).toList();
    }

    @PatchMapping("/users/{id}/role")
    public UserSummary updateUserRole(@PathVariable Long id, @Valid @RequestBody AdminUserRoleRequest req) {
        UserAccount user = userRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));
        user.setRole(req.role());
        return authService.toSummary(userRepo.save(user));
    }

    @PostMapping("/categories")
    @ResponseStatus(HttpStatus.CREATED)
    public Category createCategory(@Valid @RequestBody AdminCategoryRequest req) {
        Category cat = new Category();
        applyCategory(cat, req);
        return categoryRepo.save(cat);
    }

    @PutMapping("/categories/{id}")
    public Category updateCategory(@PathVariable Long id, @Valid @RequestBody AdminCategoryRequest req) {
        Category cat = categoryRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found."));
        applyCategory(cat, req);
        return categoryRepo.save(cat);
    }

    @PostMapping("/exhibitions")
    @ResponseStatus(HttpStatus.CREATED)
    public Exhibition createExhibition(@Valid @RequestBody AdminExhibitionRequest req) {
        Exhibition ex = new Exhibition();
        applyExhibition(ex, req);
        return exhibitionRepo.save(ex);
    }

    @PutMapping("/exhibitions/{id}")
    public Exhibition updateExhibition(@PathVariable Long id, @Valid @RequestBody AdminExhibitionRequest req) {
        Exhibition ex = exhibitionRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Exhibition not found."));
        applyExhibition(ex, req);
        return exhibitionRepo.save(ex);
    }

    @DeleteMapping("/exhibitions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteExhibition(@PathVariable Long id) {
        exhibitionRepo.deleteById(id);
    }

    @PostMapping("/inventions")
    @ResponseStatus(HttpStatus.CREATED)
    public Invention createInvention(@Valid @RequestBody AdminInventionRequest req) {
        Invention inv = new Invention();
        applyInvention(inv, req);
        return inventionRepo.save(inv);
    }

    @PutMapping("/inventions/{id}")
    public Invention updateInvention(@PathVariable Long id, @Valid @RequestBody AdminInventionRequest req) {
        Invention inv = inventionRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invention not found."));
        applyInvention(inv, req);
        return inventionRepo.save(inv);
    }

    @DeleteMapping("/inventions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteInvention(@PathVariable Long id) {
        inventionRepo.deleteById(id);
    }

    @PostMapping("/quizzes")
    @ResponseStatus(HttpStatus.CREATED)
    public Quiz createQuiz(@Valid @RequestBody AdminQuizRequest req) {
        Quiz q = new Quiz();
        q.setSlug(req.slug());
        q.setTitle(req.title());
        q.setDescription(req.description());
        q.setDifficulty(req.difficulty());
        if (req.exhibitionId() != null) {
            q.setExhibition(exhibitionRepo.findById(req.exhibitionId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid exhibitionId")));
        }
        return quizRepo.save(q);
    }

    @PatchMapping("/capsule/{id}/feature")
    public TimeCapsuleMessage toggleCapsuleFeatured(@PathVariable Long id) {
        TimeCapsuleMessage msg = capsuleRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Message not found."));
        msg.setFeatured(!msg.isFeatured());
        return capsuleRepo.save(msg);
    }

    @DeleteMapping("/capsule/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCapsule(@PathVariable Long id) {
        capsuleRepo.deleteById(id);
    }

    private void applyCategory(Category cat, AdminCategoryRequest req) {
        cat.setSlug(req.slug().trim());
        cat.setName(req.name().trim());
        cat.setDescription(req.description().trim());
        cat.setAccentColor(req.accentColor().trim());
        cat.setIconKey(req.iconKey().trim());
    }

    private void applyExhibition(Exhibition ex, AdminExhibitionRequest req) {
        Category cat = categoryRepo.findById(req.categoryId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid categoryId."));
        ex.setSlug(req.slug().trim());
        ex.setTitle(req.title().trim());
        ex.setSubtitle(req.subtitle().trim());
        ex.setAtmosphereSummary(req.atmosphereSummary().trim());
        ex.setThemeColor(req.themeColor().trim());
        ex.setVisualMotif(req.visualMotif().trim());
        ex.setHeroImageUrl(req.heroImageUrl().trim());
        ex.setDisplayOrder(req.displayOrder());
        ex.setFeatured(req.featured());
        ex.setCategory(cat);
    }

    private void applyInvention(Invention inv, AdminInventionRequest req) {
        Exhibition ex = exhibitionRepo.findById(req.exhibitionId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid exhibitionId."));
        Category cat = categoryRepo.findById(req.categoryId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid categoryId."));
        inv.setSlug(req.slug().trim());
        inv.setTitle(req.title().trim());
        inv.setDiscoveryYear(req.discoveryYear());
        inv.setEraType(req.eraType());
        inv.setExhibition(ex);
        inv.setCategory(cat);
        inv.setSummary(req.summary().trim());
        inv.setProblemSolved(req.problemSolved().trim());
        inv.setHowItWorks(req.howItWorks().trim());
        inv.setHumanImpact(req.humanImpact().trim());
        inv.setEthicsChallenges(req.ethicsChallenges().trim());
        inv.setStory2046(req.story2046().trim());
        inv.setImageUrl(req.imageUrl().trim());
        inv.setFeatured(req.featured());
    }
}
