package com.spring1.demo11.controller;

import com.spring1.demo11.dto.FinanceDto;
import com.spring1.demo11.service.GeminiService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // dev only; tighten in production
public class AdviceController {
    private static final Logger log = LoggerFactory.getLogger(AdviceController.class);
    private final GeminiService geminiService;

    public AdviceController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    @PostMapping("/finance/advice")
    public ResponseEntity<?> getAdvice(@RequestBody FinanceDto dto) {
        try {
            String advice = geminiService.askGeminiForAdvice(dto);
            // return advice as JSON { "advice": "..." }
            return ResponseEntity.ok().body(Map.of("advice", advice));
        } catch (Exception ex) {
            log.error("Error calling Gemini", ex);
            return ResponseEntity.status(500).body(Map.of("error", "Failed to generate advice", "detail", ex.getMessage()));
        }
    }
}
