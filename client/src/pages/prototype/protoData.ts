// PROTOTYPE ONLY — reshapes the existing placeholder data in players.ts into the
// proposed DB shape so the /proto/players page can show what the schema would enable.
// Nothing in the real app imports this file.
import { PLAYERS, PLAYER_DATA } from "@/assets/data/players";

export type ShotType = "forehand" | "backhand" | "serve" | "volley";
export type Camera = "court-level" | "broadcast" | "unknown";
export type Speed = "slow" | "normal" | "unknown";

// players table (+ proposed: tour, country)
export type ProtoPlayer = {
	slug: string;
	firstName: string;
	lastName: string;
	country: string;
	tour: "ATP" | "WTA"; // proposed new column — the current filters rely on it but the table has no such column
	hand: "right" | "left";
	serve: "platform" | "pinpoint";
	forehand: string;
	backhand: "one-handed" | "two-handed";
	image: string;
};

// shots table (+ proposed: camera, start_seconds, end_seconds, is_featured)
export type ProtoShot = {
	youtubeId: string;
	playerSlug: string;
	type: ShotType;
	subtype: string;
	camera: Camera; // proposed
	speed: Speed; // video_speed
	startSeconds: number | null; // proposed: lets one long video produce many clips
	endSeconds: number | null; // proposed
	isFeatured: boolean; // proposed: picks the hero clip per player + shot type
};

// proposed: practice_sessions table, separate from shots (single strokes) and videos (real matches only)
export type ProtoSession = {
	youtubeId: string;
	playerSlug: string; // player_id
	partner: string | null; // partner_name, e.g. "Tomas Berdych" for a practice set
	event: string | null; // e.g. "Indian Wells", "Mouratoglou Academy"
	year: number | null;
	surface: string; // hard | clay | grass
	kind: "practice set" | "hitting";
};

const EXTRA: Record<string, { country: string; tour: "ATP" | "WTA" }> = {
	federer: { country: "SUI", tour: "ATP" },
	nadal: { country: "ESP", tour: "ATP" },
	wawrinka: { country: "SUI", tour: "ATP" },
	swilliams: { country: "USA", tour: "WTA" },
};

export const PROTO_PLAYERS: ProtoPlayer[] = PLAYERS.map((p) => {
	const [firstName, ...rest] = p.name.split(" ");
	return {
		slug: p.slug,
		firstName,
		lastName: rest.join(" "),
		country: EXTRA[p.slug].country,
		tour: EXTRA[p.slug].tour,
		hand: p.hand as "right" | "left",
		serve: p.serve.toLowerCase() as "platform" | "pinpoint",
		forehand: p.forehand,
		backhand: p.backhand === "one" ? "one-handed" : "two-handed",
		// "./bgs/..." resolves relative to the current URL, so it breaks on nested routes like /proto/players
		image: p.image.replace(/^\.\//, "/"),
	};
});

const speedOf = (title: string): Speed =>
	/slow/i.test(title) ? "slow" : /court level|match play/i.test(title) ? "normal" : "unknown";
const cameraOf = (title: string): Camera =>
	/court level/i.test(title) ? "court-level" : /match play/i.test(title) ? "broadcast" : "unknown";

export const PROTO_SHOTS: ProtoShot[] = [];
export const PROTO_SESSIONS: ProtoSession[] = [];

for (const [slug, data] of Object.entries(PLAYER_DATA)) {
	const featuredSeen = new Set<string>();
	for (const v of data.videos) {
		if (v.shotType === "Practice") {
			// titles look like "Federer vs Tomas Berdych — Indian Wells 2018" or "Serena — Mouratoglou Academy 2021"
			const [who, where = ""] = v.title.split(" — ");
			const partner = who.split(/ vs /i)[1] ?? null;
			const year = where.match(/\d{4}/)?.[0];
			PROTO_SESSIONS.push({
				youtubeId: v.id,
				playerSlug: slug,
				partner,
				event: where.replace(/\s*\d{4}$/, "") || null,
				year: year ? Number(year) : null,
				surface: v.variant[0],
				kind: partner ? "practice set" : "hitting",
			});
			continue;
		}
		const type = v.shotType.toLowerCase() as ShotType;
		PROTO_SHOTS.push({
			youtubeId: v.id,
			playerSlug: slug,
			type,
			subtype: v.variant[0].toLowerCase(),
			camera: cameraOf(v.title),
			speed: speedOf(v.title),
			startSeconds: null,
			endSeconds: null,
			isFeatured: !featuredSeen.has(type) && (featuredSeen.add(type), true),
		});
	}
}

export const playerName = (p: ProtoPlayer) => `${p.firstName} ${p.lastName}`;

// Titles become derived instead of stored: "Federer Forehand — Slow Motion"
export const shotTitle = (s: ProtoShot, p: ProtoPlayer) => {
	const view = s.speed === "slow" ? "Slow Motion" : s.camera === "court-level" ? "Court Level" : s.camera === "broadcast" ? "Match Play" : "";
	const type = s.type[0].toUpperCase() + s.type.slice(1);
	return `${p.lastName} ${type}${view ? ` — ${view}` : ""}`;
};
