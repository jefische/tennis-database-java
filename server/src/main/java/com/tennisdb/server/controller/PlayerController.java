package com.tennisdb.server.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.tennisdb.server.dto.ErrorResponse;
import com.tennisdb.server.dto.PlayerResponse;
import com.tennisdb.server.dto.ShotResponse;
import com.tennisdb.server.service.PlayerService;

// Under /api because /players is also a React route that Spring serves in production
@RestController
@RequestMapping("/api")
public class PlayerController {

	private final PlayerService playerService;

	public PlayerController(PlayerService playerService) {
		this.playerService = playerService;
	}

	/** All players with per-type shot counts (player cards). */
	@GetMapping("/players")
	public ResponseEntity<List<PlayerResponse>> getPlayers() {
		return ResponseEntity.ok(playerService.getPlayers());
	}

	/** One player and their active shots (player page tabs). */
	@GetMapping("/players/{slug}")
	public ResponseEntity<?> getPlayer(@PathVariable String slug) {
		return playerService.getPlayer(slug)
			.<ResponseEntity<?>>map(ResponseEntity::ok)
			.orElseGet(() -> ResponseEntity.status(404).body(new ErrorResponse(404, "Player not found")));
	}

	/** Cross-player shots ("By shot" view), e.g. /api/shots?type=backhand&backhand=one-handed&speed=slow */
	@GetMapping("/shots")
	public ResponseEntity<List<ShotResponse>> searchShots(
			@RequestParam(required = false) String type,
			@RequestParam(required = false) String hand,
			@RequestParam(required = false) String backhand,
			@RequestParam(required = false) String speed) {
		return ResponseEntity.ok(playerService.searchShots(type, hand, backhand, speed));
	}
}
