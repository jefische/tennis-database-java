import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useApi } from "@/hooks/useApi";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import type { Player, Shot } from "@/types";
import { playerName } from "@/utils/players";
import CompareTray from "@/components/players/CompareTray";
import PlayerPanel from "@/components/players/PlayerPanel";
import PlayersView from "@/components/players/PlayersView";
import ShotsView from "@/components/players/ShotsView";

// Routes: /players (By player), /players?view=shots (By shot), /players/:slug (one player).
// The selected tab and clip live in ?type= and ?v= (see useWatchParams).
export default function Players() {
	const { slug } = useParams<{ slug: string }>();
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const [compare, setCompare] = useState<Shot[]>([]);
	const { data: players = [], error, loading } = useApi<Player[]>("/api/players");

	const mode = !slug && searchParams.get("view") === "shots" ? "shots" : "players";
	const player = slug ? players.find((p) => p.slug === slug) : undefined;

	useDocumentTitle(player ? `The Tennis Archive | ${playerName(player)} Technique` : "The Tennis Archive | Player Technique");
	useDocumentMeta("Watch shot specific videos or players court level");

	// Keeps at most two clips: adding a third replaces the older one
	const toggleCompare = (shot: Shot) =>
		setCompare((c) => (c.some((x) => x.id === shot.id) ? c.filter((x) => x.id !== shot.id) : [...c.slice(-1), shot]));

	return (
		<div className="h-[calc(100vh-64px)] overflow-auto bg-background px-4 py-8 sm:px-8 lg:px-16">
			<div className="mx-auto max-w-7xl">
				<div className="mb-6 flex flex-wrap items-end justify-between gap-4">
					<div>
						<h1 className="text-3xl font-bold text-foreground">Technique</h1>
						<p className="mt-1 text-muted-foreground">Browse by player, or compare one shot across players.</p>
					</div>
					<div className="flex rounded-full bg-muted p-1">
						{(["players", "shots"] as const).map((m) => (
							<button
								key={m}
								onClick={() => navigate(m === "shots" ? "/players?view=shots" : "/players")}
								className={cn(
									"cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
									mode === m
										? "bg-background text-foreground shadow"
										: "text-muted-foreground hover:bg-background/50 hover:text-foreground",
								)}
							>
								{m === "players" ? "By player" : "By shot"}
							</button>
						))}
					</div>
				</div>

				<CompareTray shots={compare} clear={() => setCompare([])} />

				{slug ? (
					<PlayerPanel
						key={slug}
						slug={slug}
						compare={compare}
						toggleCompare={toggleCompare}
						onBack={() => navigate("/players")}
					/>
				) : error ? (
					<p className="text-foreground">Couldn&apos;t load players. Try again later.</p>
				) : loading && players.length === 0 ? (
					<p className="text-muted-foreground">Loading…</p>
				) : mode === "players" ? (
					<PlayersView players={players} onOpen={(s) => navigate(`/players/${s}`)} />
				) : (
					<ShotsView players={players} compare={compare} toggleCompare={toggleCompare} />
				)}
			</div>
		</div>
	);
}
