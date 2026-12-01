package com.tennisdb.server.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.tennisdb.server.model.Shot;

@Repository
public interface ShotRepository extends JpaRepository<Shot, Long> {

	/** Per-player, per-type counts of active shots, for the player cards. */
	interface ShotCount {
		Long getPlayerId();
		String getType();
		Long getTotal();
	}

	@Query("""
		select s.player.id as playerId, s.type as type, count(s) as total
		from Shot s
		where s.status = 'active'
		group by s.player.id, s.type
		""")
	List<ShotCount> countActiveByPlayerAndType();

	// "join fetch" loads the player in the same query (avoids one extra query per shot)
	@Query("""
		select s from Shot s join fetch s.player p
		where p.slug = :slug and s.status = 'active'
		order by s.type, s.sortOrder asc nulls last, s.id
		""")
	List<Shot> findActiveByPlayerSlug(@Param("slug") String slug);

	/** Cross-player search. Any null parameter means "don't filter on it". */
	@Query("""
		select s from Shot s join fetch s.player p
		where s.status = 'active'
		  and (:type is null or s.type = :type)
		  and (:hand is null or p.hand = :hand)
		  and (:backhand is null or p.backhand = :backhand)
		  and (:speed is null or s.videoSpeed = :speed)
		order by p.lastName, p.firstName, s.sortOrder asc nulls last, s.id
		""")
	List<Shot> search(
		@Param("type") String type,
		@Param("hand") String hand,
		@Param("backhand") String backhand,
		@Param("speed") String speed);
}
