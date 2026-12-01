// Initial Filters data structure for reference
/*
let initFilters = {
	tags: {
		Classic: {
			title: "Classic",
			count: 2,
			include: true,
		},
		Comeback: {
			title: "Comeback",
			count: 70,
			include: true,
		},
	},
	tournament: {
		AustralianOpen: {
			title: "Australian Open",
			year: [2025, 2024],
			count: 3,
			include: true,
		},
		USOpen: {
			title: "US Open",
			year: [2025, 2024],
			count: 3,
			include: true,
		},
	},
	year: {
		2025: { title: 2025, include: true, count: 1 },
		2024: { title: 2024, include: false, count: 3 },
	}
};

let allVideos = [
	{
		"videoId": 225,
		"tournament": "Acapulco Open",
		"year": 2022,
		"youtubeId": "Ulb-bUZmQ_A",
		"player1": "Rafael Nadal",
		"player2": "Daniil Medvedev",
		"title": "Rafael Nadal vs. Daniil Medvedev | Acapulco Open 2022 Semifinals",
		"round": "Semifinals",
		"summary": "{\n    \"winner\": \"Rafael Nadal\",\n    \"score\": \"6-3, 6-3\",\n    \"matchRating\": 4.2,\n    \"overview\": \"Rafael Nadal defeated Daniil Medvedev 6-3, 6-3 in a compelling Acapulco Open semifinal. Nadal dominated the first set, but the second was a titanic battle. Nadal saved 11 break points, including a monumental 20-minute service game, showcasing his clutch play. Despite the straight-sets score, Medvedev pushed Nadal, highlighting their blossoming rivalry.\",\n    \"highlights\": [\n        \"Nadal's strong start, carrying momentum from the Australian Open final.\",\n        \"Medvedev's struggle with his second serve and unforced errors in the first set.\",\n        \"Nadal saving 11 break points in the second set, including a monumental 20-minute service game.\",\n        \"Medvedev's tactical adjustments and effective use of drop shots in the second set.\",\n        \"Nadal's 'sublime' and 'rock solid' performance under immense pressure.\"\n    ],\n    \"tags\": [\n        \"rivalry\",\n        \"clutch performance\",\n        \"marathon game\",\n        \"straight sets\"\n    ]\n}",
		"tags": "[\"Rivalry\", \"Clutch Performance\", \"Marathon Game\", \"Straight Sets\"]",
		"summaryStatus": "yes",
		"duration": "1hr 59min",
		"created": null
	},
	{
		player1: "Jannik Sinner",
		player2: "Alexander Zverev",
		round: "Finals",
		title: "Jannik Sinner v Alexander Zverev Full Match | Australian Open 2025 (2hr 36min)"
		tournament: 'Australian Open',
		year: 2025,
		youtube_id: "9_3APf0X_-8",
		__v: 0,
		_id: '676...338e',

	}
]; 
*/

import { Dispatch, SetStateAction } from "react";

type Rounds = "1" | "2" | "3" | "4" | "Quarterfinal" | "Semifinal" | "Final" | "Exhibition";

export interface Video {
	videoId: number;
	tournament: string;
	year: number;
	youtubeId: string;
	player1: string;
	player2: string;
	title: string;
	round: Rounds;
	summary: string | null;
	summaryStatus: "yes" | "no_transcript" | null;
	duration: number;
	tags?: string | null;
	// The API sends an ISO string; some paths convert it to a Date, others don't.
	createdAt: Date | string | null;
}

/** Display order for the video grid. */
export type SortMode = "tournament" | "newest" | "oldest";

// export type Videos = Video | null;

// export interface VideoFilters {
//     [key: string]: { // index signatures for unknown property names
//         title: string,
//         year?: number[],
//         count: number,
//         include: boolean
//     }
// }

// export interface VideoFilterItem {
// 	title: string | number;
// 	year?: number[];
// 	count: number;
// 	include: boolean;
// }

type BaseFilterItem = {
	// title: string | number;
	count: number;
	// include: boolean;
};

export type TournamentFilterItem = BaseFilterItem & {
	title: string;
	year: number[];
};

export type YearFilterItem = BaseFilterItem & {
	title: number;
};

export type TagFilterItem = BaseFilterItem & {
	title: string;
};

export interface VideoFilters {
	tournament: {
		[key: string]: TournamentFilterItem;
	};
	year: {
		[key: string]: YearFilterItem;
	};
	tag: {
		[key: string]: TagFilterItem;
	};
}

export type Selected = { tournament: Record<string, true>; year: Record<string, true>; tag: Record<string, true> };
// or { tournament: string[]; year: string[] }

export type setVideosFunction = Dispatch<SetStateAction<Video[]>>;
export type setFiltersFunction = Dispatch<SetStateAction<VideoFilters>>;

export interface VideoCards {
	id: string;
	title: string;
	duration?: number;
	maxWidth?: number;
	summary?: string | null;
	summaryStatus: "yes" | "no_transcript" | null;
	// allVideos: Videos[];
	// setAllVideos: (videos: Videos[]) => void;
	// setActiveVideos: (videos: Videos[]) => void;
}

export type User = {
	username: string;
	email?: string;
	role: string;
	token: string;
} | null;

/* AISummary examples:
{
	"winner": "Jannik Sinner",
    "score": "6-3, 6-4, 6-4",
    "matchRating": 3.8,
    "overview": "Jannik Sinner defeated Ben Shelton in straight sets, 6-3, 6-4, 6-4, in a commanding performance at the Australian Open Quarterfinals. Sinner's relentless pressure and exceptional returning proved too much for Shelton, who fought valiantly but couldn't secure a set. The Italian advances to the semifinals.",
    "highlights": [
        "Jannik Sinner delivered a 'master class' performance, showcasing power, precision, and poise throughout the match.",
        "Ben Shelton unleashed a tournament-fastest serve at 232 km/h, highlighting his immense power.",
        "Sinner's exceptional return game and defensive skills maintained 'unyielding baseline pressure' on Shelton.",
        "Shelton showed improved backhand play and effective net approaches, winning 14 of 21 points at the net.",
        "Sinner extended his impressive head-to-head streak to 22 consecutive sets won against Shelton."
    ],
    "tags": [
        "straight-sets victory",
        "dominant performance",
        "quarterfinal",
        "rivalry"
    ],
	status: "yes"
}

{
	"winner": "",
    "score": "",
    "matchRating": 0,
    "overview": "No transcript available for this video",
    "highlights": [""],
    "tags": [""],
	status: "no_transcript"
}

{
	"winner": "",
    "score": "",
    "matchRating": 0,
    "overview": "Login as an admin to generate a summary for this video",
    "highlights": [""],
    "tags": [""],
	status: null
}
*/
export interface AISummary {
	winner: string;
	score: string;
	matchRating: number;
	overview: string;
	highlights: string[];
	tags: string[];
	status: "yes" | "no_transcript" | null;
}

export interface NavbarProps {
	darkMode: boolean;
	setDarkMode: (option: boolean) => void;
}

// ---------- Players & shots (GET /api/players, /api/players/{slug}, /api/shots) ----------

export type ShotType = "forehand" | "backhand" | "serve" | "volley";
/** Tabs on the players page: the stroke types plus practice sessions. */
export type ShotTab = ShotType | "practice";

export interface Player {
	slug: string;
	firstName: string;
	lastName: string;
	country: string | null;
	tour: "ATP" | "WTA" | null;
	hand: "right" | "left" | null;
	serve: "platform" | "pinpoint" | null;
	forehand: string | null;
	backhand: "one-handed" | "two-handed" | null;
	/** Filename only; see playerImage() */
	imageId: string | null;
	careerStatus: "active" | "injured" | "retired";
	/** Active shots per type, e.g. { forehand: 3, practice: 5 } */
	shotCounts: Partial<Record<ShotTab, number>>;
}

export interface Shot {
	id: number;
	youtubeId: string;
	type: ShotTab;
	/** Strokes: e.g. "topspin", "one-handed". Practice: "practice-set" | "hitting" */
	subtype: string | null;
	/** Practice: surface (hard | clay | grass) */
	variant: string | null;
	title: string | null;
	videoSpeed: "slow" | "normal" | null;
	/** Lowest plays first; null sorts last */
	sortOrder: number | null;
	playerSlug: string;
	playerName: string;
}

export interface PlayerDetail {
	player: Player;
	shots: Shot[];
}
