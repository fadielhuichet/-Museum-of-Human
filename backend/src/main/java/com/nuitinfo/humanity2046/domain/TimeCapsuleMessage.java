package com.nuitinfo.humanity2046.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "time_capsule_messages")
public class TimeCapsuleMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private UserAccount user;

    @Column(nullable = false, length = 80)
    private String authorAlias;

    @Column(nullable = false, length = 80)
    private String focusTheme;

    @Column(nullable = false, length = 800)
    private String message;

    @Column(nullable = false)
    private boolean featured = false;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public TimeCapsuleMessage() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public UserAccount getUser() { return user; }
    public void setUser(UserAccount user) { this.user = user; }
    public String getAuthorAlias() { return authorAlias; }
    public void setAuthorAlias(String authorAlias) { this.authorAlias = authorAlias; }
    public String getFocusTheme() { return focusTheme; }
    public void setFocusTheme(String focusTheme) { this.focusTheme = focusTheme; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
