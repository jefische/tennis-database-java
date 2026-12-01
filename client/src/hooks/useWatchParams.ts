import { useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

/**
 * The players page keeps the selected tab (?type=) and playing clip (?v=) in the URL,
 * so links are shareable and refresh keeps the clip. Other params (e.g. ?view=shots) are preserved.
 */
export function useWatchParams() {
	const [params, setParams] = useSearchParams();

	const update = useCallback(
		(changes: { type?: string | null; v?: string | null }) =>
			setParams(
			(prev) => {
				const next = new URLSearchParams(prev);
				for (const [key, value] of Object.entries(changes)) {
					if (value == null) next.delete(key);
					else next.set(key, value);
				}
				return next;
			},
			// replace: picking clips shouldn't stack up history entries; back leaves the page
			{ replace: true },
		),
		[setParams],
	);

	return { type: params.get("type"), v: params.get("v"), update };
}

/**
 * Writes the tab actually shown into ?type= when it was picked by default (or the URL had an
 * invalid value), so the URL always matches the page. Uses replace, so no extra history entry.
 */
export function useSyncTypeParam(
	shown: string | undefined,
	inUrl: string | null,
	update: ReturnType<typeof useWatchParams>["update"],
) {
	useEffect(() => {
		if (shown && shown !== inUrl) update({ type: shown });
	}, [shown, inUrl, update]);
}
