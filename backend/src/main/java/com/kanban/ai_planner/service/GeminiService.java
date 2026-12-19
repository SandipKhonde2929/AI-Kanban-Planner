
package com.kanban.ai_planner.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kanban.ai_planner.exception.AiServiceException;
import com.kanban.ai_planner.model.Priority;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    public record AiTaskItem(String title, String description, String priority) {

        public Priority priorityEnum() {
            try {
                return Priority.valueOf(
                    priority == null ? "MEDIUM" : priority.trim().toUpperCase()
                );
            } catch (IllegalArgumentException e) {
                return Priority.MEDIUM;
            }
        }
    }

    private final RestClient client;
    private final ObjectMapper mapper;
    private final String apiKey;
    private final String model;

    public GeminiService(
            @Value("${gemini.api-key:}") String apiKey,
            @Value("${gemini.model}") String model,
            @Value("${gemini.base-url}") String baseUrl,
            ObjectMapper mapper) {

        this.apiKey = apiKey;
        this.model = model;
        this.mapper = mapper;

        this.client = RestClient.builder()
                .baseUrl(baseUrl)
                .build();

        System.out.println(
            "Gemini API configured: " + !apiKey.isBlank()
        );

        System.out.println("Gemini model: " + model);
    }

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    public List<AiTaskItem> breakdown(String goal) {

        String prompt = """
                You are a software project planner.
                Break the goal below into 5 to 6 small, logical tasks
                for a developer (for example UI, backend route, database, testing).

                Respond ONLY with a JSON array.
                Each item must be:
                {"title": "short title, max 80 characters",
                 "description": "one sentence",
                 "priority": "LOW" | "MEDIUM" | "HIGH"}

                Goal: %s
                """.formatted(goal);

        String text = generate(prompt, true);

        try {
            List<AiTaskItem> items = mapper.readValue(
                    stripFences(text),
                    new TypeReference<List<AiTaskItem>>() {}
            );

            List<AiTaskItem> valid = items.stream()
                    .filter(i -> i.title() != null && !i.title().isBlank())
                    .limit(8)
                    .toList();

            if (valid.isEmpty()) {
                throw new AiServiceException(
                    "AI returned no tasks. Try rewording the goal."
                );
            }

            return valid;

        } catch (AiServiceException e) {
            throw e;
        } catch (Exception e) {
            throw new AiServiceException(
                "AI returned an unexpected format. Try again.", e
            );
        }
    }

    public String summarize(
            String title,
            String description,
            List<String> subTasks,
            int minutes) {

        String prompt = """
                Write a short summary report (3 to 4 sentences, plain text, no markdown)
                of this completed development task.

                Mention what was done and the time spent.

                Title: %s
                Description: %s
                Sub-tasks: %s
                Time spent: %d minutes
                """.formatted(
                    title,
                    description == null ? "-" : description,
                    String.join("; ", subTasks),
                    minutes
                );

        return generate(prompt, false).trim();
    }

    private String generate(String prompt, boolean json) {

        if (!isConfigured()) {
            throw new AiServiceException(
                "Gemini API key is not configured on the server"
            );
        }

        Map<String, Object> body = new HashMap<>();

        body.put(
            "contents",
            List.of(
                Map.of(
                    "parts",
                    List.of(Map.of("text", prompt))
                )
            )
        );

        if (json) {
            body.put(
                "generationConfig",
                Map.of("responseMimeType", "application/json")
            );
        }

        try {

            JsonNode res = client.post()
                    .uri("/v1beta/models/{model}:generateContent", model)
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);

            String responseText = res == null
                    ? ""
                    : res.path("candidates")
                         .path(0)
                         .path("content")
                         .path("parts")
                         .path(0)
                         .path("text")
                         .asText("");

            if (responseText.isBlank()) {
                throw new AiServiceException(
                    "AI returned an empty response"
                );
            }

            return responseText;

        } catch (RestClientResponseException e) {

            System.err.println("========== GEMINI API ERROR ==========");
            System.err.println("HTTP Status: " + e.getStatusCode());
            System.err.println("Error Details: " + e.getResponseBodyAsString());
            System.err.println("======================================");

            throw new AiServiceException(
                "Gemini API Error: HTTP "
                + e.getStatusCode().value()
                + ". Check VS Code Terminal for details.",
                e
            );

        } catch (RestClientException e) {

            e.printStackTrace();

            throw new AiServiceException(
                "Could not connect to Gemini API. Check internet connection.",
                e
            );
        }
    }

    private String stripFences(String s) {

        String t = s.trim();

        if (t.startsWith("```")) {
            t = t.replaceFirst("^```[a-zA-Z]*\\s*", "")
                 .replaceFirst("\\s*```$", "");
        }

        return t.trim();
    }
}
