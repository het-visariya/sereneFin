package com.spring1.demo11.dto;


import lombok.Data;


import java.math.BigDecimal;


@Data
public class FinanceDto {
    private Integer age;
    private String employmentType;
    private BigDecimal annualIncome;
    private String incomeSources;
    private BigDecimal investments;
    private String assetBreakup;
    private String liabilities;
    private String emergencyCorpus;
    private String taxRegime;
    private String taxDeductions;
    private String riskProfile;
    private String shortTermGoals;
    private String mediumTermGoals;
    private String longTermGoals;
}