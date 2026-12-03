package com.nuitinfo.humanity2046.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "exhibitions")
public class Exhibition {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 90)
    private String slug;

    @Column(nullable = false, length = 140)
    private String title;

    @Column(nullable = false, length = 220)
    private String subtitle;

    @Column(nullable = false, length = 1000)
    private String atmosphereSummary;

    @Column(nullable = false, length = 30)
    private String themeColor;

    @Column(nullable = false, length = 60)
    private String visualMotif;

    @Column(nullable = false, length = 255)
    private String heroImageUrl;

    @Column(nullable = false)
    private int displayOrder;

    @Column(nullable = false)
    private boolean featured = true;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    public Exhibition() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSubtitle() { return subtitle; }
    public void setSubtitle(String subtitle) { this.subtitle = subtitle; }
    public String getAtmosphereSummary() { return atmosphereSummary; }
    public void setAtmosphereSummary(String atmosphereSummary) { this.atmosphereSummary = atmosphereSummary; }
    public String getThemeColor() { return themeColor; }
    public void setThemeColor(String themeColor) { this.themeColor = themeColor; }
    public String getVisualMotif() { return visualMotif; }
    public void setVisualMotif(String visualMotif) { this.visualMotif = visualMotif; }
    public String getHeroImageUrl() { return heroImageUrl; }
    public void setHeroImageUrl(String heroImageUrl) { this.heroImageUrl = heroImageUrl; }
    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }
}
