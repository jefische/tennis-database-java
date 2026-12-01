import { cn } from "@/lib/utils";
import type { Shot } from "@/types";
import { shotTitle } from "@/utils/players";
import Tag from "./Tag";

/** A practice video (a shot with type "practice": subtype = kind, variant = surface). */
export default function SessionCard({
	session: s,
	active,
	onPlay,
}: {
	session: Shot;
	active?: boolean;
	onPlay: () => void;
}) {
	return (
		<button
			onClick={onPlay}
			className={cn(
				"cursor-pointer overflow-hidden rounded-xl border bg-card text-left transition-all hover:shadow-lg",
				active ? "border-primary ring-2 ring-primary" : "border-border",
			)}
		>
			<div
				className="h-32 bg-cover bg-center"
				style={{ backgroundImage: `url(https://img.youtube.com/vi/${s.youtubeId}/0.jpg)` }}
			/>
			<div className="p-3">
				<p className="text-sm font-medium text-foreground">{shotTitle(s)}</p>
				<div className="mt-1 flex gap-1">
					{s.subtype && <Tag>{s.subtype}</Tag>}
					{s.variant && <Tag>{s.variant}</Tag>}
				</div>
			</div>
		</button>
	);
}
