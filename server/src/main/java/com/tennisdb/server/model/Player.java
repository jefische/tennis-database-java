package com.tennisdb.server.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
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
@Table(name = "players")
public class Player {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "first_name", nullable = false)
    private String firstName;

    @Column(name = "last_name", nullable = false)
    private String lastName;

    private String country;

    @Column(nullable = false, unique = true)
    private String slug;

    private String hand;
    private String serve;
    private String forehand;
    private String backhand;
    private String tour;

    @Column(name = "image_id")
    private String imageId;

    @Column(name = "career_status")
    private String careerStatus = "active"; // Hibernate sends NULL otherwise, bypassing the DB default

    @Column(name = "created_at", insertable = false, updatable = false)
    private Instant createdAt;
}
