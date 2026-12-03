package com.nuitinfo.humanity2046.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "visitor_activity")
public class VisitorActivity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private UserAccount user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "exhibition_id")
    private Exhibition exhibition;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "invention_id")
    private Invention invention;

    @Column(nullable = false)
    private boolean visited = false;

    @Column(nullable = false)
    private boolean favorite = false;

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    public VisitorActivity() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public UserAccount getUser() { return user; }
    public void setUser(UserAccount user) { this.user = user; }
    public Exhibition getExhibition() { return exhibition; }
    public void setExhibition(Exhibition exhibition) { this.exhibition = exhibition; }
    public Invention getInvention() { return invention; }
    public void setInvention(Invention invention) { this.invention = invention; }
    public boolean isVisited() { return visited; }
    public void setVisited(boolean visited) { this.visited = visited; }
    public boolean isFavorite() { return favorite; }
    public void setFavorite(boolean favorite) { this.favorite = favorite; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
