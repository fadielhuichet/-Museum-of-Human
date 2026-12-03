package com.nuitinfo.humanity2046.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "future_scenarios")
public class FutureScenario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String slug;

    @Column(nullable = false, length = 260)
    private String promptQuestion;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(nullable = false, length = 1200)
    private String summary;

    @Column(nullable = false, length = 2500)
    private String positiveImpacts;

    @Column(nullable = false, length = 2500)
    private String risksAndChallenges;

    @Column(nullable = false, length = 1000)
    private String keyVariables;

    @Column(nullable = false, length = 80)
    private String domainTag;

    @Column(nullable = false)
    private boolean hypothetical = true;

    public FutureScenario() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getPromptQuestion() { return promptQuestion; }
    public void setPromptQuestion(String promptQuestion) { this.promptQuestion = promptQuestion; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getPositiveImpacts() { return positiveImpacts; }
    public void setPositiveImpacts(String positiveImpacts) { this.positiveImpacts = positiveImpacts; }
    public String getRisksAndChallenges() { return risksAndChallenges; }
    public void setRisksAndChallenges(String risksAndChallenges) { this.risksAndChallenges = risksAndChallenges; }
    public String getKeyVariables() { return keyVariables; }
    public void setKeyVariables(String keyVariables) { this.keyVariables = keyVariables; }
    public String getDomainTag() { return domainTag; }
    public void setDomainTag(String domainTag) { this.domainTag = domainTag; }
    public boolean isHypothetical() { return hypothetical; }
    public void setHypothetical(boolean hypothetical) { this.hypothetical = hypothetical; }
}
