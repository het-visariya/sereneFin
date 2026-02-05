package com.spring1.demo11.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "finance_submission")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class FinanceSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private Integer age;

    @Column(name = "employment_type")
    private String employmentType;

    @Column(name = "annual_income", precision = 15, scale = 2)
    private BigDecimal annualIncome;

    @Column(name = "income_sources", columnDefinition = "TEXT")
    private String incomeSources;

    @Column(name = "investments", precision = 15, scale = 2)
    private BigDecimal investments;

    @Column(name = "asset_breakup", columnDefinition = "TEXT")
    private String assetBreakup;

    @Column(name = "liabilities", columnDefinition = "TEXT")
    private String liabilities;

    @Column(name = "emergency_corpus")
    private String emergencyCorpus;

    @Column(name = "tax_regime")
    private String taxRegime;

    @Column(name = "tax_deductions", columnDefinition = "TEXT")
    private String taxDeductions;

    @Column(name = "risk_profile")
    private String riskProfile;

    @Column(name = "short_term_goals", columnDefinition = "TEXT")
    private String shortTermGoals;

    @Column(name = "medium_term_goals", columnDefinition = "TEXT")
    private String mediumTermGoals;

    @Column(name = "long_term_goals", columnDefinition = "TEXT")
    private String longTermGoals;

    @Column(name = "raw_payload", columnDefinition = "JSON")
    private String rawPayload;
}
