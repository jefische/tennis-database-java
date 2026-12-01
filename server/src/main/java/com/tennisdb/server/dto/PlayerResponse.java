package com.tennisdb.server.dto;

import java.util.Map;

/** A player card. shotCounts maps shot type -> number of active shots, e.g. {"forehand": 6}. */
public record PlayerResponse(
	String slug,
	String firstName,
	String lastName,
	String country,
	String tour,
	String hand,
	String serve,
	String forehand,
	String backhand,
	String imageId,
	String careerStatus,
	Map<String, Long> shotCounts) {
}
