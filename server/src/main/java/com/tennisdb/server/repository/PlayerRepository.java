package com.tennisdb.server.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.tennisdb.server.model.Player;

@Repository
public interface PlayerRepository extends JpaRepository<Player, Long> {

	Optional<Player> findBySlug(String slug);

	List<Player> findAllByOrderByLastNameAscFirstNameAsc();
}
