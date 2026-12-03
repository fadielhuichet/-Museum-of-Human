package com.nuitinfo.humanity2046.service;

import com.nuitinfo.humanity2046.domain.EraType;
import com.nuitinfo.humanity2046.domain.Invention;
import com.nuitinfo.humanity2046.domain.TimelineEvent;
import com.nuitinfo.humanity2046.dto.ApiDtos.CuratorAskRequest;
import com.nuitinfo.humanity2046.dto.ApiDtos.CuratorAskResponse;
import com.nuitinfo.humanity2046.dto.ApiDtos.CuratorCitation;
import com.nuitinfo.humanity2046.repository.ExhibitionRepository;
import com.nuitinfo.humanity2046.repository.InventionRepository;
import com.nuitinfo.humanity2046.repository.TimelineEventRepository;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class CuratorService {

    private static final String ARCHIVE_MODE = "MUSEUM_ARCHIVE_RETRIEVAL";
    private static final String ARCHIVE_NOTICE =
        "Answered directly from the HUMANITY 2046 curated museum archive (offline database retrieval mode — no external generative LLM was invoked). Historical entries (2006–2025) and fictional 2046 scenarios are explicitly distinguished.";

    private final InventionRepository inventionRepo;
    private final ExhibitionRepository exhibitionRepo;
    private final TimelineEventRepository timelineRepo;

    public CuratorService(
        InventionRepository inventionRepo,
        ExhibitionRepository exhibitionRepo,
        TimelineEventRepository timelineRepo
    ) {
        this.inventionRepo = inventionRepo;
        this.exhibitionRepo = exhibitionRepo;
        this.timelineRepo = timelineRepo;
    }

    public CuratorAskResponse answer(CuratorAskRequest req) {
        String q = req.question().toLowerCase(Locale.ROOT).trim();
        List<Invention> all = inventionRepo.findAllByOrderByDiscoveryYearAsc();

        Set<String> tokens = Arrays.stream(q.replaceAll("[^a-z0-9\\s]", " ").split("\\s+"))
            .filter(t -> t.length() >= 3 && !STOP_WORDS.contains(t))
            .collect(Collectors.toSet());

        List<ScoredInvention> scored = all.stream()
            .map(inv -> new ScoredInvention(inv, scoreInvention(inv, q, tokens, req.currentRoomSlug(), req.currentInventionSlug())))
            .sorted((a, b) -> Integer.compare(b.score(), a.score()))
            .toList();

        List<Invention> topMatches = scored.stream()
            .filter(s -> s.score() > 0)
            .limit(3)
            .map(ScoredInvention::invention)
            .toList();

        if (topMatches.isEmpty()) {
            topMatches = all.stream().filter(Invention::isFeatured).limit(3).toList();
        }

        StringBuilder answer = new StringBuilder();
        if (q.contains("most important") || q.contains("greatest") || q.contains("top invention")) {
            answer.append("Across our 2006–2046 collection, the museum highlights both verified foundations and speculative turning points:\n\n");
        } else if (q.contains("2046") || q.contains("future") || q.contains("achieve")) {
            answer.append("In the museum's fictional 2026–2046 scenarios, several breakthroughs reshape daily life—presented as creative foresight rather than verified fact:\n\n");
        } else if (q.contains("environment") || q.contains("climate") || q.contains("ocean") || q.contains("energy")) {
            answer.append("Within our Environmental Innovation and Energy & Sustainability galleries, these records show how restoration and clean power evolved:\n\n");
        } else if (q.contains("medicine") || q.contains("health") || q.contains("ai") || q.contains("artificial intelligence")) {
            answer.append("Drawing directly from the Medicine & Human Health and AI & Robotics archives:\n\n");
        } else {
            answer.append("Based on the HUMANITY 2046 museum catalog, here are the closest archival records for your question:\n\n");
        }

        for (Invention inv : topMatches) {
            String eraLabel = inv.getEraType() == EraType.HISTORICAL_FACT
                ? "Verified Historical Milestone"
                : "Fictional Future Scenario";
            answer.append(String.format(
                "• **%s** (%d · %s — *%s*): %s Impact: %s%n",
                inv.getTitle(),
                inv.getDiscoveryYear(),
                eraLabel,
                inv.getExhibition().getTitle(),
                inv.getSummary(),
                inv.getHumanImpact()
            ));
        }

        List<TimelineEvent> relatedEvents = timelineRepo.findAllByOrderByYearAsc().stream()
            .filter(ev -> tokens.stream().anyMatch(t ->
                ev.getTitle().toLowerCase(Locale.ROOT).contains(t) ||
                ev.getDescription().toLowerCase(Locale.ROOT).contains(t)))
            .limit(2)
            .toList();

        if (!relatedEvents.isEmpty()) {
            answer.append("\nRelated Time Portal markers:\n");
            for (TimelineEvent ev : relatedEvents) {
                answer.append(String.format("• %d — %s (%s)%n",
                    ev.getYear(),
                    ev.getTitle(),
                    ev.getEraType() == EraType.HISTORICAL_FACT ? "Historical" : "Fictional Scenario"));
            }
        }

        List<CuratorCitation> citations = topMatches.stream()
            .map(inv -> new CuratorCitation(
                inv.getTitle(),
                inv.getSlug(),
                inv.getDiscoveryYear(),
                inv.getEraType(),
                inv.getExhibition().getTitle()
            ))
            .toList();

        List<String> followUps = List.of(
            "What ethical risks accompany 2046 medical and AI scenarios?",
            "Show me inventions that protect the environment and oceans.",
            "How did space exploration evolve between 2020 and 2046?",
            "Compare real 2006–2025 milestones with fictional 2026–2046 visions."
        );

        return new CuratorAskResponse(answer.toString().trim(), ARCHIVE_MODE, ARCHIVE_NOTICE, citations, followUps);
    }

    private int scoreInvention(
        Invention inv,
        String rawQuestion,
        Set<String> tokens,
        String currentRoomSlug,
        String currentInventionSlug
    ) {
        int score = 0;
        String haystack = (
            inv.getTitle() + " " +
            inv.getSummary() + " " +
            inv.getProblemSolved() + " " +
            inv.getHowItWorks() + " " +
            inv.getHumanImpact() + " " +
            inv.getEthicsChallenges() + " " +
            inv.getCategory().getName() + " " +
            inv.getExhibition().getTitle()
        ).toLowerCase(Locale.ROOT);

        for (String token : tokens) {
            if (inv.getTitle().toLowerCase(Locale.ROOT).contains(token)) score += 6;
            if (inv.getCategory().getName().toLowerCase(Locale.ROOT).contains(token)) score += 4;
            if (haystack.contains(token)) score += 2;
        }
        if (rawQuestion.contains("2046") && inv.getEraType() == EraType.FICTIONAL_FUTURE) score += 3;
        if (rawQuestion.contains("history") && inv.getEraType() == EraType.HISTORICAL_FACT) score += 3;
        if (currentRoomSlug != null && currentRoomSlug.equals(inv.getExhibition().getSlug())) score += 2;
        if (currentInventionSlug != null && currentInventionSlug.equals(inv.getSlug())) score += 5;
        if (inv.isFeatured()) score += 1;
        return score;
    }

    private record ScoredInvention(Invention invention, int score) {}

    private static final Set<String> STOP_WORDS = Set.of(
        "what", "was", "were", "the", "most", "did", "how", "could", "would",
        "show", "that", "with", "from", "this", "about", "into", "last", "years",
        "humanity", "achieve", "change", "between", "have", "are", "for", "and"
    );
}
