import { useState } from "react";
import { useApi } from "@/hooks/useApi";
import { useSyncTypeParam, useWatchParams } from "@/hooks/useWatchParams";
import type { Player, Shot, ShotTab } from "@/types";
import { shotTitle } from "@/utils/players";
import Chip from "./Chip";
import ClipCard from "./ClipCard";
import { BACKHANDS, HANDS, SHOT_TYPES, cap } from "./constants";
import Facet from "./Facet";
import NowPlaying from "./NowPlaying";
import SessionCard from "./SessionCard";

const TABS: ShotTab[] = [...SHOT_TYPES, "practice"];

const groupByPlayer = (shots: Shot[]) =>
	shots.reduce<Record<string, Shot[]>>((acc, s) => {
		(acc[s.playerSlug] ??= []).push(s);
		return acc;
	}, {});

/**
 * "By shot" view: one shot type across all players. Clips play in place.
 * URL: /players?view=shots&type=backhand&v=<youtubeId>. Filtering happens on the server.
 */
export default function ShotsView({
	players,
	compare,
	toggleCompare,
}: {
	players: Player[];
	compare: Shot[];
	toggleCompare: (shot: Shot) => void;
}) {
	const params = useWatchParams();
	const type: ShotTab = TABS.find((t) => t === params.type) ?? "forehand";
	useSyncTypeParam(type, params.type, params.update);
	const setType = (t: ShotTab) => params.update({ type: t, v: null });
	const play = (id: string) => params.update({ type, v: id });

	const [hand, setHand] = useState<(typeof HANDS)[number] | null>(null);
	const [bh, setBh] = useState<(typeof BACKHANDS)[number] | null>(null);
	const [speed, setSpeed] = useState<"slow" | "normal" | null>(null);
	const isPractice = type === "practice";

	// Only send the filters that apply to this tab
	const query = new URLSearchParams({ type });
	if (hand) query.set("hand", hand);
	if (bh && type === "backhand") query.set("backhand", bh);
	if (speed && !isPractice) query.set("speed", speed);
	const { data: shots = [], error, loading } = useApi<Shot[]>(`/api/shots?${query}`);

	const total = (t: ShotTab) => players.reduce((sum, p) => sum + (p.shotCounts[t] ?? 0), 0);
	const playing = shots.find((s) => s.youtubeId === params.v);

	return (
		<>
			<div className="mb-4 flex flex-wrap gap-2">
				{TABS.map((t) => (
					<Chip key={t} active={type === t} onClick={() => setType(t)}>
						{cap(t)} <span className="opacity-60">{total(t)}</span>
					</Chip>
				))}
			</div>
			<div className="mb-6 flex flex-col gap-2">
				<Facet label="Plays" options={HANDS} value={hand} onChange={setHand} />
				{type === "backhand" && <Facet label="Backhand" options={BACKHANDS} value={bh} onChange={setBh} />}
				{!isPractice && <Facet label="Speed" options={["slow", "normal"] as const} value={speed} onChange={setSpeed} />}
			</div>

			{playing && (
				<NowPlaying id={playing.youtubeId} title={shotTitle(playing)} onClose={() => params.update({ v: null })} />
			)}

			{error && <p className="text-foreground">Couldn&apos;t load clips. Try again later.</p>}
			{!error && loading && shots.length === 0 && <p className="text-muted-foreground">Loading…</p>}
			{!error && !loading && shots.length === 0 && <p className="text-muted-foreground">No clips match.</p>}

			{Object.entries(groupByPlayer(shots)).map(([slug, list]) => (
				<section key={slug} className="mb-8">
					<h3 className="mb-3 text-lg font-semibold text-foreground">
						{list[0].playerName} <span className="text-sm font-normal text-muted-foreground">{list.length}</span>
					</h3>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
						{list.map((s) =>
							s.type === "practice" ? (
								<SessionCard
									key={s.id}
									session={s}
									active={s.youtubeId === params.v}
									onPlay={() => play(s.youtubeId)}
								/>
							) : (
								<ClipCard
									key={s.id}
									shot={s}
									playing={s.youtubeId === params.v}
									compared={compare.some((c) => c.id === s.id)}
									onCompare={() => toggleCompare(s)}
									onPlay={() => play(s.youtubeId)}
								/>
							),
						)}
					</div>
				</section>
			))}
		</>
	);
}
