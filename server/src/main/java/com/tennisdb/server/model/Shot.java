package com.tennisdb.server.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Table(name = "shots")
public class Shot {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "player_id")
    private Player player;

    private String title;

    @Column(nullable = false)
    private String type;

    private String subtype;

    private String variant;

    @Column(name = "youtube_id", nullable = false)
    private String youtubeId;

    @Column(name = "video_speed")
    private String videoSpeed;

    @Column(name = "sort_order")
    private Integer sortOrder; // lowest = hero clip for its player + type; NULL sorts last

    private String status = "active"; // Hibernate sends NULL otherwise, bypassing the DB default

    @Column(name = "created_at", insertable = false, updatable = false)
    private Instant createdAt;
}
