import type { Player, Shot } from "@/types";

export const playerName = (p: Pick<Player, "firstName" | "lastName">) => `${p.firstName} ${p.lastName}`;

/** Images live in public/bgs/player_cards/{slug}/. Absolute path so nested routes resolve it. */
export const playerImage = (p: Pick<Player, "slug" | "imageId">) =>
	p.imageId ? `/bgs/player_cards/${p.slug}/${p.imageId}` : undefined;

/** Stored title if there is one (practice), else derived: "Federer Forehand — Slow Motion". */
export const shotTitle = (s: Shot) => {
	if (s.title) return s.title;
	const lastName = s.playerName.split(" ").slice(1).join(" ") || s.playerName;
	const type = s.type[0].toUpperCase() + s.type.slice(1);
	return `${lastName} ${type}${s.videoSpeed === "slow" ? " — Slow Motion" : ""}`;
};
