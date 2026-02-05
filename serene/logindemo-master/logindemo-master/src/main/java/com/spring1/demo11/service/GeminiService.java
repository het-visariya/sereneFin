package com.spring1.demo11.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring1.demo11.dto.FinanceDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;

/**
 * GeminiService for the newer generateContent endpoint (v1beta).
 * Expects:
 *   gemini.endpoint=https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent
 *   gemini.api-key=...
 *
 * Sends API key via 'x-goog-api-key' header.
 */
@Service
public class GeminiService {

    private static final Logger log = LoggerFactory.getLogger(GeminiService.class);

    private final ObjectMapper objectMapper;
    private final HttpClient http;
    private final String endpointUrl;
    private final String apiKey;

    public GeminiService(ObjectMapper objectMapper,
                         @Value("${gemini.endpoint:}") String endpointUrl,
                         @Value("${gemini.api-key:}") String apiKey) {
        this.objectMapper = objectMapper;
        this.http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(15)).build();
        this.endpointUrl = endpointUrl;
        this.apiKey = apiKey;
    }

    private String safe(Object o) {
        return o == null ? "N/A" : o.toString();
    }

    private String buildPrompt(FinanceDto f) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are a professional financial advisor. Given the client's profile below, provide a concise, practical financial plan (3–6 bullet points):\n\n");
        sb.append(String.format("Age: %s\n", safe(f.getAge())));
        sb.append(String.format("Employment Type: %s\n", safe(f.getEmploymentType())));
        sb.append(String.format("Annual Income: ₹%s\n", safe(f.getAnnualIncome())));
        sb.append(String.format("Income Sources: %s\n", safe(f.getIncomeSources())));
        sb.append(String.format("Current Investments (₹): %s\n", safe(f.getInvestments())));
        sb.append(String.format("Asset Allocation: %s\n", safe(f.getAssetBreakup())));
        sb.append(String.format("Liabilities: %s\n", safe(f.getLiabilities())));
        sb.append(String.format("Emergency Fund (months): %s\n", safe(f.getEmergencyCorpus())));
        sb.append(String.format("Tax Regime: %s\n", safe(f.getTaxRegime())));
        sb.append(String.format("Tax Deductions: %s\n", safe(f.getTaxDeductions())));
        sb.append(String.format("Risk Profile: %s\n", safe(f.getRiskProfile())));
        sb.append(String.format("Short-term Goals: %s\n", safe(f.getShortTermGoals())));
        sb.append(String.format("Medium-term Goals: %s\n", safe(f.getMediumTermGoals())));
        sb.append(String.format("Long-term Goals: %s\n", safe(f.getLongTermGoals())));
        sb.append("\nReturn a short, actionable financial plan in plain text. If data is missing, make reasonable assumptions and note them briefly.");
        return sb.toString();
    }

    /**
     * Ask Gemini (generateContent) for financial advice.
     */
    public String askGeminiForAdvice(FinanceDto dto) throws Exception {
        if (endpointUrl == null || endpointUrl.isBlank()) {
            throw new IllegalStateException("Gemini endpoint not configured (gemini.endpoint)");
        }

        String prompt = buildPrompt(dto);

        // ✅ Correct v1beta body format
        Map<String, Object> body = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", prompt)
                        ))
                )
        );

        String requestJson = objectMapper.writeValueAsString(body);

        HttpRequest.Builder reqBuilder = HttpRequest.newBuilder()
                .uri(URI.create(endpointUrl))
                .timeout(Duration.ofSeconds(30))
                .header("Content-Type", "application/json");

        if (apiKey != null && !apiKey.isBlank()) {
            reqBuilder.header("x-goog-api-key", apiKey);
        }

        reqBuilder.POST(HttpRequest.BodyPublishers.ofString(requestJson));
        HttpRequest request = reqBuilder.build();

        HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            log.error("Gemini request failed status={} body={}", response.statusCode(), response.body());
            throw new RuntimeException("Gemini API error: " + response.statusCode() + " - " + response.body());
        }

        String respBody = response.body();
        JsonNode root = objectMapper.readTree(respBody);

        // Typical v1beta response parsing
        if (root.has("candidates") && root.path("candidates").isArray() && root.path("candidates").size() > 0) {
            JsonNode cand0 = root.path("candidates").get(0);
            if (cand0.has("content") && cand0.path("content").isArray() && cand0.path("content").size() > 0) {
                JsonNode content0 = cand0.path("content").get(0);
                if (content0.has("parts") && content0.path("parts").isArray()) {
                    StringBuilder sb = new StringBuilder();
                    for (JsonNode part : content0.path("parts")) {
                        sb.append(part.path("text").asText("")).append("\n");
                    }
                    return sb.toString().trim();
                }
                if (content0.has("text")) return content0.path("text").asText();
            }
        }

        JsonNode found = findFirstTextNode(root);
        if (found != null) return found.asText();

        return respBody;
    }

    private JsonNode findFirstTextNode(JsonNode node) {
        if (node == null) return null;
        if (node.has("text")) return node.path("text");
        for (JsonNode child : node) {
            JsonNode f = findFirstTextNode(child);
            if (f != null) return f;
        }
        return null;
    }
}
