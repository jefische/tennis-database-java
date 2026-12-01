package com.tennisdb.server.dto;

public record ShotResponse(
	Long id,
	String youtubeId,
	String type,
	String subtype,
	String variant,
	String title,
	String videoSpeed,
	Integer sortOrder,
	String playerSlug,
	String playerName) {
}
