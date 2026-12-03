package com.nuitinfo.humanity2046.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "inventions")
public class Invention {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 120)
    private String slug;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(nullable = false)
    private int discoveryYear;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private EraType eraType;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "exhibition_id", nullable = false)
    private Exhibition exhibition;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(nullable = false, length = 600)
    private String summary;

    @Column(nullable = false, length = 2000)
    private String problemSolved;

    @Column(nullable = false, length = 2000)
    private String howItWorks;

    @Column(nullable = false, length = 2000)
    private String humanImpact;

    @Column(nullable = false, length = 2000)
    private String ethicsChallenges;

    @Column(nullable = false, length = 3000)
    private String story2046;

    @Column(nullable = false, length = 255)
    private String imageUrl;

    @Column(nullable = false)
    private boolean featured = false;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public Invention() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public int getDiscoveryYear() { return discoveryYear; }
    public void setDiscoveryYear(int discoveryYear) { this.discoveryYear = discoveryYear; }
    public EraType getEraType() { return eraType; }
    public void setEraType(EraType eraType) { this.eraType = eraType; }
    public Exhibition getExhibition() { return exhibition; }
    public void setExhibition(Exhibition exhibition) { this.exhibition = exhibition; }
    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getProblemSolved() { return problemSolved; }
    public void setProblemSolved(String problemSolved) { this.problemSolved = problemSolved; }
    public String getHowItWorks() { return howItWorks; }
    public void setHowItWorks(String howItWorks) { this.howItWorks = howItWorks; }
    public String getHumanImpact() { return humanImpact; }
    public void setHumanImpact(String humanImpact) { this.humanImpact = humanImpact; }
    public String getEthicsChallenges() { return ethicsChallenges; }
    public void setEthicsChallenges(String ethicsChallenges) { this.ethicsChallenges = ethicsChallenges; }
    public String getStory2046() { return story2046; }
    public void setStory2046(String story2046) { this.story2046 = story2046; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
