import { useEffect, useState } from "react";

type ApiState<T> = {
	data?: T;
	/** HTTP status code, or "network" when the request itself failed */
	error?: number | "network";
	loading: boolean;
};

/**
 * GETs `${VITE_API_URL}${path}` and refetches when the path changes.
 * Keeps the previous data while a new request loads, so filter changes don't flash empty.
 */
export function useApi<T>(path: string) {
	const [state, setState] = useState<ApiState<T>>({ loading: true });

	useEffect(() => {
		const controller = new AbortController();
		setState((s) => ({ data: s.data, loading: true }));

		fetch(`${import.meta.env.VITE_API_URL}${path}`, { signal: controller.signal })
			.then((res) => {
				if (!res.ok) throw res.status;
				return res.json() as Promise<T>;
			})
			.then((data) => setState({ data, loading: false }))
			.catch((err) => {
				if (controller.signal.aborted) return; // path changed or unmounted
				setState({ error: typeof err === "number" ? err : "network", loading: false });
			});

		return () => controller.abort();
	}, [path]);

	return state;
}
