package com.tennisdb.server.dto;

import java.util.List;

/** A player plus all of their active shots, ordered by type then sort_order (hero clip first). */
public record PlayerDetailResponse(PlayerResponse player, List<ShotResponse> shots) {
}
