package com.nuitinfo.humanity2046.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "timeline_events")
public class TimelineEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "event_year", nullable = false)
    private int year;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(nullable = false, length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private EraType eraType;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "invention_id")
    private Invention invention;

    @Column(nullable = false, length = 30)
    private String significanceLevel = "MILESTONE";

    public TimelineEvent() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public int getYear() { return year; }
    public void setYear(int year) { this.year = year; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public EraType getEraType() { return eraType; }
    public void setEraType(EraType eraType) { this.eraType = eraType; }
    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }
    public Invention getInvention() { return invention; }
    public void setInvention(Invention invention) { this.invention = invention; }
    public String getSignificanceLevel() { return significanceLevel; }
    public void setSignificanceLevel(String significanceLevel) { this.significanceLevel = significanceLevel; }
}
