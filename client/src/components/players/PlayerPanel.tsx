import { cn } from "@/lib/utils";
import { useApi } from "@/hooks/useApi";
import { useSyncTypeParam, useWatchParams } from "@/hooks/useWatchParams";
import type { PlayerDetail, Shot, ShotTab } from "@/types";
import { playerImage, playerName, shotTitle } from "@/utils/players";
import Chip from "./Chip";
import ClipCard from "./ClipCard";
import { SHOT_TYPES, cap } from "./constants";
import NowPlaying from "./NowPlaying";
import SessionCard from "./SessionCard";
import Tag from "./Tag";

const TABS: ShotTab[] = [...SHOT_TYPES, "practice"];

/**
 * One player's page: header, shot-type tabs, player and clip grid.
 * URL: /players/:slug?type=backhand&v=<youtubeId>. Without ?v= the tab's first clip plays
 * (the API returns shots ordered by sort_order, so the featured clip comes first).
 */
export default function PlayerPanel({
	slug,
	compare,
	toggleCompare,
	onBack,
}: {
	slug: string;
	compare: Shot[];
	toggleCompare: (shot: Shot) => void;
	onBack: () => void;
}) {
	const { data, error, loading } = useApi<PlayerDetail>(`/api/players/${encodeURIComponent(slug)}`);
	const params = useWatchParams();

	const shots = data?.shots ?? [];
	const tabs = TABS.filter((t) => shots.some((s) => s.type === t));

	// Tab: ?type= if valid, else the tab containing ?v=, else the first tab with clips
	const type: ShotTab | undefined =
		tabs.find((t) => t === params.type) ?? shots.find((s) => s.youtubeId === params.v)?.type ?? tabs[0];
	useSyncTypeParam(type, params.type, params.update);

	const ofType = shots.filter((s) => s.type === type);
	// Ignore a ?v= that isn't in the current tab (e.g. a stale or mistyped link)
	const playing = ofType.find((s) => s.youtubeId === params.v) ?? ofType[0];

	const selectTab = (t: ShotTab) => params.update({ type: t, v: null });
	const play = (id: string) => params.update({ type: type ?? null, v: id });

	const back = (
		<button
			onClick={onBack}
			className="mb-4 cursor-pointer text-sm text-muted-foreground transition-colors hover:text-foreground"
		>
			← All players
		</button>
	);

	if (error) {
		return (
			<div>
				{back}
				<p className="text-foreground">{error === 404 ? "Player not found." : "Couldn't load this player. Try again later."}</p>
			</div>
		);
	}
	if (loading && !data) {
		return (
			<div>
				{back}
				<p className="text-muted-foreground">Loading…</p>
			</div>
		);
	}
	if (!data) return null;

	const { player } = data;

	return (
		<div>
			{back}

			<header className="mb-6 flex items-center gap-5">
				<img src={playerImage(player)} alt="" className="size-20 rounded-full bg-muted object-cover" />
				<div>
					<h2 className="text-3xl font-bold text-foreground">{playerName(player)}</h2>
					<div className="mt-1 flex flex-wrap gap-1">
						{player.country && <Tag>{player.country}</Tag>}
						{player.tour && <Tag>{player.tour}</Tag>}
						{player.hand && <Tag>{player.hand}-handed</Tag>}
						{player.forehand && <Tag>{player.forehand} FH grip</Tag>}
						{player.backhand && <Tag>{player.backhand} BH</Tag>}
						{player.serve && <Tag>{player.serve} serve</Tag>}
						{player.careerStatus !== "active" && <Tag>{player.careerStatus}</Tag>}
					</div>
				</div>
			</header>

			<div className="mb-4 flex flex-wrap gap-2">
				{TABS.map((t) => {
					const n = player.shotCounts[t] ?? 0;
					return (
						<Chip key={t} active={type === t} disabled={n === 0} onClick={() => selectTab(t)}>
							<span className={cn(n === 0 && "opacity-40")}>
								{cap(t)} <span className="opacity-60">{n}</span>
							</span>
						</Chip>
					);
				})}
			</div>

			{playing && <NowPlaying id={playing.youtubeId} title={shotTitle(playing)} />}

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{ofType.map((s) =>
					s.type === "practice" ? (
						<SessionCard
							key={s.id}
							session={s}
							active={s.youtubeId === playing?.youtubeId}
							onPlay={() => play(s.youtubeId)}
						/>
					) : (
						<ClipCard
							key={s.id}
							shot={s}
							playing={s.youtubeId === playing?.youtubeId}
							compared={compare.some((c) => c.id === s.id)}
							onCompare={() => toggleCompare(s)}
							onPlay={() => play(s.youtubeId)}
						/>
					),
				)}
			</div>
		</div>
	);
}
