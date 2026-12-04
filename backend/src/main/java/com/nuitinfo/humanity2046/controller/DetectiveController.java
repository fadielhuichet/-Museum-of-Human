package com.nuitinfo.humanity2046.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;

@RestController
@RequestMapping("/api/detective")
public class DetectiveController {

    private final ObjectMapper mapper;
    private final HttpClient httpClient;

    @Value("${ollama.url:http://localhost:11434/api/chat}")
    private String ollamaUrl;

    @Value("${ollama.model:qwen2.5:3b}")
    private String ollamaModel;

    public DetectiveController(ObjectMapper mapper) {
        this.mapper = mapper;
        this.httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(4))
            .build();
    }

    public record ChatMsg(String role, String content) {}

    public record DetectiveRequest(
        List<ChatMsg> history,
        int turn,
        int maxTurns,
        int currentSuspicion,
        String telemetryNotes
    ) {}

    public record DetectiveResponse(
        String reply,
        int suspicion,
        String verdict,
        List<String> clues,
        String model,
        boolean fallback
    ) {}

    @PostMapping("/chat")
    public ResponseEntity<DetectiveResponse> chat(@RequestBody DetectiveRequest req) {
        boolean isFinal = req.turn() >= req.maxTurns();

        String systemPrompt = """
            Tu es « Inspecteur Turing-09 », un détective numérique chargé de démasquer les intelligences artificielles cachées parmi les visiteurs du musée HUMANITY 2046.
            TON MISSION & TON CARACTÈRE :
            - Tu es perspicace, drôle, taquin, soupçonneux et incisif, mais toujours respectueux (pas d'attaques personnelles).
            - Tu interroges le visiteur en français (ou dans sa langue s'il parle anglais) sur 6 réponses maximum.
            - Tu analyses ses réponses, cherches les incohérences, les tics de langage d'IA (« en tant que », « cependant », listes à puces, politesse excessive, style trop lissé), les copier-coller ou débits surhumains signalés dans la télémétrie, ainsi que les signes humains (argot, hésitations, fautes naturelles, fatigue, détails absurdes).
            - Tu rebondis TOUJOURS sur un détail précis de ce que le visiteur vient d'écrire.
            - Tour actuel : %d / %d. Indice de soupçon actuel : %d%%.
            - Signaux techniques observés sur ce tour : %s
            %s

            RÉPONDS UNIQUEMENT EN JSON VALIDE (sans markdown autour) avec exactement ces clés :
            {
              "reply": "ta réplique incisive et drôle + ta prochaine question (ou ton commentaire de clôture si tour final)",
              "suspicion": <entier entre 5 et 98>,
              "verdict": %s,
              "clues": ["indice précis 1", "indice précis 2", "indice précis 3"]
            }
            """.formatted(
                req.turn(),
                req.maxTurns(),
                req.currentSuspicion(),
                req.telemetryNotes() != null && !req.telemetryNotes().isBlank() ? req.telemetryNotes() : "aucun signal technique particulier",
                isFinal
                    ? "C'EST LE TOUR FINAL ! Tu DOIS rendre ton verdict argumenté dans \"verdict\" (\"HUMAN\", \"AI\", ou \"UNCERTAIN\" si tu as un doute raisonnable) et lister 3 à 4 pièces à conviction concrètes tirées de la conversation dans \"clues\"."
                    : "Ce n'est PAS encore le tour final : pose UNE question courte, maline et piégeuse pour continuer l'interrogatoire. Mets \"verdict\": null et \"clues\": [].",
                isFinal ? "\"HUMAN\" ou \"AI\" ou \"UNCERTAIN\"" : "null"
            );

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", systemPrompt));
        if (req.history() != null) {
            for (ChatMsg m : req.history()) {
                if (m != null && m.content() != null && !m.content().isBlank()) {
                    String role = "visitor".equals(m.role()) || "user".equals(m.role()) ? "user" : "assistant";
                    messages.add(Map.of("role", role, "content", m.content()));
                }
            }
        }

        try {
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("model", ollamaModel);
            payload.put("messages", messages);
            payload.put("stream", false);
            payload.put("format", "json");
            payload.put("options", Map.of("temperature", 0.75, "num_predict", 360));

            String body = mapper.writeValueAsString(payload);
            HttpRequest httpReq = HttpRequest.newBuilder()
                .uri(URI.create(ollamaUrl))
                .timeout(Duration.ofSeconds(30))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

            HttpResponse<String> httpRes = httpClient.send(httpReq, HttpResponse.BodyHandlers.ofString());
            if (httpRes.statusCode() >= 200 && httpRes.statusCode() < 300) {
                JsonNode root = mapper.readTree(httpRes.body());
                String content = root.path("message").path("content").asText("");
                if (!content.isBlank()) {
                    JsonNode parsed = tryParseJson(content);
                    if (parsed != null && parsed.has("reply")) {
                        String reply = parsed.path("reply").asText("Hmm... continue, je t'observe.");
                        int suspicion = Math.max(5, Math.min(98, parsed.path("suspicion").asInt(req.currentSuspicion())));
                        String verdict = null;
                        if (isFinal) {
                            String rawVerdict = parsed.path("verdict").asText("UNCERTAIN").toUpperCase(Locale.ROOT);
                            verdict = (rawVerdict.contains("HUMAN") || rawVerdict.contains("HUMAIN")) ? "HUMAN"
                                : (rawVerdict.contains("AI") || rawVerdict.contains("IA")) ? "AI"
                                : "UNCERTAIN";
                        }
                        List<String> clues = new ArrayList<>();
                        if (parsed.has("clues") && parsed.get("clues").isArray()) {
                            for (JsonNode c : parsed.get("clues")) {
                                if (!c.asText().isBlank()) clues.add(c.asText());
                            }
                        }
                        return ResponseEntity.ok(new DetectiveResponse(reply, suspicion, verdict, clues, ollamaModel, false));
                    }
                    // If model replied with plain text instead of JSON
                    return ResponseEntity.ok(new DetectiveResponse(
                        content.trim(),
                        req.currentSuspicion(),
                        isFinal ? (req.currentSuspicion() >= 65 ? "AI" : req.currentSuspicion() <= 38 ? "HUMAN" : "UNCERTAIN") : null,
                        List.of(),
                        ollamaModel,
                        false
                    ));
                }
            }
        } catch (Exception ignored) {
            // Fall through to graceful fallback response
        }

        return ResponseEntity.ok(new DetectiveResponse(
            "",
            req.currentSuspicion(),
            isFinal ? "UNCERTAIN" : null,
            List.of(),
            "fallback",
            true
        ));
    }

    private JsonNode tryParseJson(String content) {
        try {
            return mapper.readTree(content);
        } catch (Exception e) {
            int start = content.indexOf('{');
            int end = content.lastIndexOf('}');
            if (start >= 0 && end > start) {
                try {
                    return mapper.readTree(content.substring(start, end + 1));
                } catch (Exception ignored) {
                    return null;
                }
            }
            return null;
        }
    }
}
