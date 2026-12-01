import type { Shot } from "@/types";
import { shotTitle } from "@/utils/players";
import Embed from "./Embed";

/** Side-by-side player for up to two clips. Shared by both views. */
export default function CompareTray({ shots, clear }: { shots: Shot[]; clear: () => void }) {
	if (shots.length === 0) return null;
	return (
		<section className="mb-8 rounded-xl border border-border bg-card p-4">
			<div className="mb-3 flex items-center justify-between">
				<h2 className="font-semibold text-foreground">
					Compare {shots.length === 1 && <span className="text-sm text-muted-foreground">— pick one more clip</span>}
				</h2>
				<button onClick={clear} className="cursor-pointer text-sm text-muted-foreground transition-colors hover:text-foreground">
					Clear
				</button>
			</div>
			<div className="grid gap-4 md:grid-cols-2">
				{shots.map((s) => (
					<div key={s.youtubeId}>
						<Embed id={s.youtubeId} />
						<p className="mt-2 text-sm text-foreground">{shotTitle(s)}</p>
					</div>
				))}
			</div>
		</section>
	);
}
