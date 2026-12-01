import { useEffect, useRef } from "react";
import Embed from "./Embed";

/** The in-page video player. Scrolls itself into view when the clip changes. */
export default function NowPlaying({ id, title, onClose }: { id: string; title: string; onClose?: () => void }) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		// "nearest" only scrolls when the player is off-screen (e.g. a card far down the grid was clicked)
		ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
	}, [id]);

	return (
		<div ref={ref} className="mb-6 max-w-4xl scroll-mt-4">
			<Embed id={id} />
			<div className="mt-2 flex items-center justify-between gap-4">
				<p className="text-sm font-medium text-foreground">{title}</p>
				{onClose && (
					<button
						onClick={onClose}
						className="cursor-pointer text-sm text-muted-foreground transition-colors hover:text-foreground"
					>
						Close
					</button>
				)}
			</div>
		</div>
	);
}
