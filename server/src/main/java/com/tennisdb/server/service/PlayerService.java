package com.tennisdb.server.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.tennisdb.server.dto.PlayerDetailResponse;
import com.tennisdb.server.dto.PlayerResponse;
import com.tennisdb.server.dto.ShotResponse;
import com.tennisdb.server.model.Player;
import com.tennisdb.server.model.Shot;
import com.tennisdb.server.repository.PlayerRepository;
import com.tennisdb.server.repository.ShotRepository;

@Service
@Transactional(readOnly = true)
public class PlayerService {

	private final PlayerRepository playerRepository;
	private final ShotRepository shotRepository;

	public PlayerService(PlayerRepository playerRepository, ShotRepository shotRepository) {
		this.playerRepository = playerRepository;
		this.shotRepository = shotRepository;
	}

	public List<PlayerResponse> getPlayers() {
		// One grouped query for all counts instead of one count query per player
		Map<Long, Map<String, Long>> counts = new HashMap<>();
		for (ShotRepository.ShotCount c : shotRepository.countActiveByPlayerAndType()) {
			counts.computeIfAbsent(c.getPlayerId(), id -> new HashMap<>()).put(c.getType(), c.getTotal());
		}

		return playerRepository.findAllByOrderByLastNameAscFirstNameAsc().stream()
			.map(p -> toResponse(p, counts.getOrDefault(p.getId(), Map.of())))
			.toList();
	}

	public Optional<PlayerDetailResponse> getPlayer(String slug) {
		return playerRepository.findBySlug(slug).map(player -> {
			List<ShotResponse> shots = shotRepository.findActiveByPlayerSlug(slug).stream()
				.map(PlayerService::toResponse)
				.toList();
			Map<String, Long> counts = shots.stream()
				.collect(Collectors.groupingBy(ShotResponse::type, Collectors.counting()));
			return new PlayerDetailResponse(toResponse(player, counts), shots);
		});
	}

	public List<ShotResponse> searchShots(String type, String hand, String backhand, String speed) {
		return shotRepository.search(type, hand, backhand, speed).stream()
			.map(PlayerService::toResponse)
			.toList();
	}

	private static PlayerResponse toResponse(Player p, Map<String, Long> shotCounts) {
		return new PlayerResponse(
			p.getSlug(), p.getFirstName(), p.getLastName(), p.getCountry(), p.getTour(),
			p.getHand(), p.getServe(), p.getForehand(), p.getBackhand(),
			p.getImageId(), p.getCareerStatus(), shotCounts);
	}

	private static ShotResponse toResponse(Shot s) {
		Player p = s.getPlayer();
		return new ShotResponse(
			s.getId(), s.getYoutubeId(), s.getType(), s.getSubtype(), s.getVariant(), s.getTitle(),
			s.getVideoSpeed(), s.getSortOrder(), p.getSlug(), p.getFirstName() + " " + p.getLastName());
	}
}
