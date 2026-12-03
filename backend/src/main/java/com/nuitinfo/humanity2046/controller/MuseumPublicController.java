package com.nuitinfo.humanity2046.controller;

import com.nuitinfo.humanity2046.domain.*;
import com.nuitinfo.humanity2046.dto.ApiDtos.TimeCapsuleCreateRequest;
import com.nuitinfo.humanity2046.repository.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class MuseumPublicController {

    private final CategoryRepository categoryRepo;
    private final ExhibitionRepository exhibitionRepo;
    private final InventionRepository inventionRepo;
    private final TimelineEventRepository timelineRepo;
    private final FutureScenarioRepository scenarioRepo;
    private final ImpactIndicatorRepository impactRepo;
    private final QuizRepository quizRepo;
    private final BadgeRepository badgeRepo;
    private final TimeCapsuleMessageRepository capsuleRepo;

    public MuseumPublicController(
        CategoryRepository categoryRepo,
        ExhibitionRepository exhibitionRepo,
        InventionRepository inventionRepo,
        TimelineEventRepository timelineRepo,
        FutureScenarioRepository scenarioRepo,
        ImpactIndicatorRepository impactRepo,
        QuizRepository quizRepo,
        BadgeRepository badgeRepo,
        TimeCapsuleMessageRepository capsuleRepo
    ) {
        this.categoryRepo = categoryRepo;
        this.exhibitionRepo = exhibitionRepo;
        this.inventionRepo = inventionRepo;
        this.timelineRepo = timelineRepo;
        this.scenarioRepo = scenarioRepo;
        this.impactRepo = impactRepo;
        this.quizRepo = quizRepo;
        this.badgeRepo = badgeRepo;
        this.capsuleRepo = capsuleRepo;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP", "museum", "HUMANITY 2046");
    }

    @GetMapping("/categories")
    public List<Category> categories() {
        return categoryRepo.findAll();
    }

    @GetMapping("/exhibitions")
    public List<Exhibition> exhibitions() {
        return exhibitionRepo.findAllByOrderByDisplayOrderAsc();
    }

    @GetMapping("/exhibitions/{slug}")
    public Map<String, Object> exhibitionBySlug(@PathVariable String slug) {
        Exhibition ex = exhibitionRepo.findBySlug(slug)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Exhibition room not found."));
        List<Invention> inventions = inventionRepo.findByExhibitionSlugOrderByDiscoveryYearAsc(slug);
        List<Quiz> quizzes = quizRepo.findByExhibitionSlug(slug);
        return Map.of("exhibition", ex, "inventions", inventions, "quizzes", quizzes);
    }

    @GetMapping("/inventions")
    public List<Invention> inventions(
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String era,
        @RequestParam(required = false) String q
    ) {
        List<Invention> base = (category != null && !category.isBlank())
            ? inventionRepo.findByCategorySlugOrderByDiscoveryYearAsc(category)
            : inventionRepo.findAllByOrderByDiscoveryYearAsc();

        return base.stream()
            .filter(inv -> {
                if (era != null && !era.isBlank()) {
                    return inv.getEraType().name().equalsIgnoreCase(era);
                }
                return true;
            })
            .filter(inv -> {
                if (q != null && !q.isBlank()) {
                    String needle = q.toLowerCase();
                    return inv.getTitle().toLowerCase().contains(needle)
                        || inv.getSummary().toLowerCase().contains(needle)
                        || inv.getCategory().getName().toLowerCase().contains(needle);
                }
                return true;
            })
            .toList();
    }

    @GetMapping("/inventions/{slug}")
    public Invention inventionBySlug(@PathVariable String slug) {
        return inventionRepo.findBySlug(slug)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invention not found."));
    }

    @GetMapping("/timeline")
    public List<TimelineEvent> timeline(
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String era,
        @RequestParam(required = false) Integer startYear,
        @RequestParam(required = false) Integer endYear
    ) {
        List<TimelineEvent> events = (category != null && !category.isBlank())
            ? timelineRepo.findByCategorySlugOrderByYearAsc(category)
            : timelineRepo.findAllByOrderByYearAsc();

        return events.stream()
            .filter(ev -> era == null || era.isBlank() || ev.getEraType().name().equalsIgnoreCase(era))
            .filter(ev -> startYear == null || ev.getYear() >= startYear)
            .filter(ev -> endYear == null || ev.getYear() <= endYear)
            .toList();
    }

    @GetMapping("/simulator/scenarios")
    public List<FutureScenario> scenarios() {
        return scenarioRepo.findAll();
    }

    @GetMapping("/impact/indicators")
    public List<ImpactIndicator> indicators(@RequestParam(required = false) String domain) {
        if (domain != null && !domain.isBlank()) {
            return impactRepo.findByDomainIgnoreCaseOrderByYearAsc(domain);
        }
        return impactRepo.findAllByOrderByDomainAscYearAsc();
    }

    @GetMapping("/quizzes")
    public List<Quiz> quizzes() {
        return quizRepo.findAll();
    }

    @GetMapping("/quizzes/{slug}")
    public Quiz quizBySlug(@PathVariable String slug) {
        return quizRepo.findBySlug(slug)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quiz not found."));
    }

    @GetMapping("/badges")
    public List<Badge> badges() {
        return badgeRepo.findAll();
    }

    @GetMapping("/capsule")
    public List<TimeCapsuleMessage> capsuleMessages() {
        return capsuleRepo.findAllByOrderByFeaturedDescCreatedAtDesc();
    }

    @PostMapping("/capsule")
    @ResponseStatus(HttpStatus.CREATED)
    public TimeCapsuleMessage postCapsuleMessage(
        @Valid @RequestBody TimeCapsuleCreateRequest req,
        @AuthenticationPrincipal UserAccount user
    ) {
        TimeCapsuleMessage msg = new TimeCapsuleMessage();
        msg.setAuthorAlias(req.authorAlias().trim());
        msg.setFocusTheme(req.focusTheme().trim());
        msg.setMessage(req.message().trim());
        msg.setUser(user);
        msg.setFeatured(false);
        return capsuleRepo.save(msg);
    }
}
