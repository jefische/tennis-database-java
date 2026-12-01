import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Player } from "@/types";
import { playerImage, playerName } from "@/utils/players";
import { BACKHANDS, HANDS, SERVES, SHORT, SHOT_TYPES, TOURS } from "./constants";
import Facet from "./Facet";
import Tag from "./Tag";

/** "By player" view: filterable grid of player cards. */
export default function PlayersView({ players, onOpen }: { players: Player[]; onOpen: (slug: string) => void }) {
	const [tour, setTour] = useState<(typeof TOURS)[number] | null>(null);
	const [hand, setHand] = useState<(typeof HANDS)[number] | null>(null);
	const [bh, setBh] = useState<(typeof BACKHANDS)[number] | null>(null);
	const [serve, setServe] = useState<(typeof SERVES)[number] | null>(null);

	const shown = players.filter(
		(p) =>
			(!tour || p.tour === tour) &&
			(!hand || p.hand === hand) &&
			(!bh || p.backhand === bh) &&
			(!serve || p.serve === serve),
	);

	return (
		<>
			<div className="mb-6 flex flex-col gap-2">
				<Facet label="Tour" options={TOURS} value={tour} onChange={setTour} />
				<Facet label="Plays" options={HANDS} value={hand} onChange={setHand} />
				<Facet label="Backhand" options={BACKHANDS} value={bh} onChange={setBh} />
				<Facet label="Serve" options={SERVES} value={serve} onChange={setServe} />
			</div>

			{shown.length === 0 && <p className="text-muted-foreground">No players match.</p>}
			<div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-4">
				{shown.map((p) => (
					<button
						key={p.slug}
						onClick={() => onOpen(p.slug)}
						className="group cursor-pointer overflow-hidden rounded-xl border border-border bg-card text-left transition-all hover:scale-[1.02] hover:shadow-lg"
					>
						<div className="relative aspect-square bg-muted">
							{playerImage(p) && (
								<img src={playerImage(p)} alt={playerName(p)} className="h-full w-full object-cover" />
							)}
							<div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10">
								<h3 className="text-xl font-bold text-white">{playerName(p)}</h3>
								<p className="text-xs text-white/80">{[p.country, p.tour].filter(Boolean).join(" · ")}</p>
							</div>
						</div>
						<div className="flex flex-col gap-2 p-3">
							<div className="flex flex-wrap gap-1">
								{p.hand && <Tag>{p.hand === "left" ? "Lefty" : "Righty"}</Tag>}
								{p.backhand && <Tag>{p.backhand} BH</Tag>}
								{p.serve && <Tag>{p.serve} serve</Tag>}
							</div>
							<div className="flex gap-3 text-xs text-muted-foreground">
								{SHOT_TYPES.map((t) => {
									const n = p.shotCounts[t] ?? 0;
									return (
										<span key={t} className={cn(n === 0 && "opacity-40")}>
											<span className="font-semibold text-foreground">{n}</span> {SHORT[t]}
										</span>
									);
								})}
							</div>
						</div>
					</button>
				))}
			</div>
		</>
	);
}
