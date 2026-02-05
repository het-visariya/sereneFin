package com.spring1.demo11.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring1.demo11.dto.FinanceDto;
import com.spring1.demo11.model.FinanceSubmission;
import com.spring1.demo11.service.FinanceService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.spring1.demo11.model.FinanceSubmission;


/**
 * Controller to receive finance submissions.
 * Make sure FinanceDto, FinanceSubmission and FinanceService exist in the packages:
 *  - com.spring1.demo11.dto.FinanceDto
 *  - com.spring1.demo11.model.FinanceSubmission
 *  - com.spring1.demo11.service.FinanceService
 */
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // dev: allow all, tighten in production
public class FinanceController {

    private final FinanceService service;
    private final ObjectMapper objectMapper;
    private static final Logger log = LoggerFactory.getLogger(FinanceController.class);

    public FinanceController(FinanceService service, ObjectMapper objectMapper) {
        this.service = service;
        this.objectMapper = objectMapper;
    }

    @PostMapping("/finance")
    public ResponseEntity<?> receive(@RequestBody FinanceDto dto) {
        try {
            String rawJson = objectMapper.writeValueAsString(dto);
            FinanceSubmission entity = mapDtoToEntity(dto, rawJson);
            FinanceSubmission saved = service.save(entity);

            log.info("Saved finance submission id={} payload={}", saved.getId(), rawJson);
            System.out.println("Saved finance submission id=" + saved.getId() + " payload=" + rawJson);

            return ResponseEntity.status(201).body(saved.getId());
        } catch (Exception ex) {
            log.error("Error saving finance submission", ex);
            return ResponseEntity.status(500).body("error");
        }
    }

    private FinanceSubmission mapDtoToEntity(FinanceDto dto, String rawJson) {
        FinanceSubmission e = new FinanceSubmission();
        e.setAge(dto.getAge());
        e.setEmploymentType(dto.getEmploymentType());
        e.setAnnualIncome(dto.getAnnualIncome());
        e.setIncomeSources(dto.getIncomeSources());
        e.setInvestments(dto.getInvestments());
        e.setAssetBreakup(dto.getAssetBreakup());
        e.setLiabilities(dto.getLiabilities());
        e.setEmergencyCorpus(dto.getEmergencyCorpus());
        e.setTaxRegime(dto.getTaxRegime());
        e.setTaxDeductions(dto.getTaxDeductions());
        e.setRiskProfile(dto.getRiskProfile());
        e.setShortTermGoals(dto.getShortTermGoals());
        e.setMediumTermGoals(dto.getMediumTermGoals());
        e.setLongTermGoals(dto.getLongTermGoals());
        e.setRawPayload(rawJson);
        return e;
    }
}
