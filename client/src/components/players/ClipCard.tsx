import { cn } from "@/lib/utils";
import type { Shot } from "@/types";
import { shotTitle } from "@/utils/players";
import Tag from "./Tag";

export default function ClipCard({
	shot,
	playing,
	compared,
	onCompare,
	onPlay,
}: {
	shot: Shot;
	playing?: boolean;
	compared: boolean;
	onCompare: () => void;
	onPlay: () => void;
}) {
	return (
		<div
			className={cn(
				"group overflow-hidden rounded-xl border bg-card text-left transition-all hover:shadow-lg",
				compared ? "border-primary ring-2 ring-primary" : "border-border",
			)}
		>
			<button onClick={onPlay} className="block w-full cursor-pointer">
				<div
					className="relative h-36 w-full bg-cover bg-center"
					style={{ backgroundImage: `url(https://img.youtube.com/vi/${shot.youtubeId}/0.jpg)` }}
				>
					{playing ? (
						<span className="absolute left-2 top-2 rounded bg-foreground px-1.5 py-0.5 text-[10px] font-bold uppercase text-background">
							Playing
						</span>
					) : (
						shot.sortOrder != null && (
							<span className="absolute left-2 top-2 rounded bg-primary px-1.5 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
								Featured
							</span>
						)
					)}
				</div>
			</button>
			<div className="flex flex-col gap-1.5 p-3">
				<p className="text-sm font-medium text-foreground">{shotTitle(shot)}</p>
				<div className="flex flex-wrap gap-1">
					{shot.subtype && <Tag>{shot.subtype}</Tag>}
					{shot.videoSpeed && <Tag>{shot.videoSpeed}</Tag>}
				</div>
				<label className="mt-1 flex cursor-pointer items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground">
					<input type="checkbox" className="cursor-pointer" checked={compared} onChange={onCompare} />
					Compare
				</label>
			</div>
		</div>
	);
}
