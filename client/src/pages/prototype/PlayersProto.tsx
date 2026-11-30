// PROTOTYPE ONLY — explores a players page layout and what it would need from the DB.
// Route: /proto/players. Does not touch Players / PlayerDetail / PlayerShotDetail.
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
	PROTO_PLAYERS,
	PROTO_SESSIONS,
	PROTO_SHOTS,
	playerName,
	shotTitle,
	type ProtoPlayer,
	type ProtoSession,
	type ProtoShot,
	type ShotType,
} from "./protoData";

const SHOT_TYPES: ShotType[] = ["forehand", "backhand", "serve", "volley"];
const SHORT: Record<ShotType, string> = { forehand: "FH", backhand: "BH", serve: "SV", volley: "VO" };
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const bySlug = Object.fromEntries(PROTO_PLAYERS.map((p) => [p.slug, p]));

// ---------- small building blocks ----------

function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: React.ReactNode }) {
	return (
		<button
			onClick={onClick}
			className={cn(
				"rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
				active ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:bg-muted/80",
			)}
		>
			{children}
		</button>
	);
}

function Tag({ children }: { children: React.ReactNode }) {
	return <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{children}</span>;
}

function DbNote({ children }: { children: React.ReactNode }) {
	return (
		<p className="mt-2 rounded-md border border-dashed border-amber-500/60 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
			<span className="font-semibold">DB: </span>
			{children}
		</p>
	);
}

/** Toggleable facet group. A value of null means "any". */
function Facet<T extends string>({
	label,
	options,
	value,
	onChange,
}: {
	label: string;
	options: readonly T[];
	value: T | null;
	onChange: (v: T | null) => void;
}) {
	return (
		<div className="flex flex-wrap items-center gap-2">
			<span className="w-20 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
			{options.map((o) => (
				<Chip key={o} active={value === o} onClick={() => onChange(value === o ? null : o)}>
					{cap(o)}
				</Chip>
			))}
		</div>
	);
}

function ClipCard({
	shot,
	showPlayer,
	compared,
	onCompare,
	onPlay,
}: {
	shot: ProtoShot;
	showPlayer?: boolean;
	compared: boolean;
	onCompare: () => void;
	onPlay: () => void;
}) {
	const p = bySlug[shot.playerSlug];
	return (
		<div
			className={cn(
				"group overflow-hidden rounded-xl border bg-card text-left transition-all hover:shadow-lg",
				compared ? "border-primary ring-2 ring-primary" : "border-border",
			)}
		>
			<button onClick={onPlay} className="block w-full">
				<div
					className="relative h-36 w-full bg-cover bg-center"
					style={{ backgroundImage: `url(https://img.youtube.com/vi/${shot.youtubeId}/0.jpg)` }}
				>
					{shot.isFeatured && (
						<span className="absolute left-2 top-2 rounded bg-primary px-1.5 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
							Featured
						</span>
					)}
				</div>
			</button>
			<div className="flex flex-col gap-1.5 p-3">
				<p className="text-sm font-medium text-foreground">{shotTitle(shot, p)}</p>
				<div className="flex flex-wrap gap-1">
					{showPlayer && <Tag>{playerName(p)}</Tag>}
					<Tag>{shot.subtype}</Tag>
					{shot.speed !== "unknown" && <Tag>{shot.speed}</Tag>}
					{shot.camera !== "unknown" && <Tag>{shot.camera}</Tag>}
				</div>
				<label className="mt-1 flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
					<input type="checkbox" checked={compared} onChange={onCompare} />
					Compare
				</label>
			</div>
		</div>
	);
}

function Embed({ id }: { id: string }) {
	return (
		<div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
			<iframe
				className="absolute inset-0 h-full w-full"
				src={`https://www.youtube.com/embed/${id}?loop=1&playlist=${id}&mute=1`}
				allow="autoplay; encrypted-media; picture-in-picture"
				allowFullScreen
			/>
		</div>
	);
}

// ---------- compare tray (shared by both views) ----------

function CompareTray({ ids, clear }: { ids: string[]; clear: () => void }) {
	if (ids.length === 0) return null;
	const shots = ids.map((id) => PROTO_SHOTS.find((s) => s.youtubeId === id)!);
	return (
		<section className="mb-8 rounded-xl border border-border bg-card p-4">
			<div className="mb-3 flex items-center justify-between">
				<h2 className="font-semibold text-foreground">
					Compare {ids.length === 1 && <span className="text-sm text-muted-foreground">— pick one more clip</span>}
				</h2>
				<button onClick={clear} className="text-sm text-muted-foreground hover:text-foreground">
					Clear
				</button>
			</div>
			<div className="grid gap-4 md:grid-cols-2">
				{shots.map((s) => (
					<div key={s.youtubeId}>
						<Embed id={s.youtubeId} />
						<p className="mt-2 text-sm text-foreground">{shotTitle(s, bySlug[s.playerSlug])}</p>
					</div>
				))}
			</div>
			<DbNote>
				A side-by-side view needs both clips trimmed to the stroke itself:
				<code> start_seconds / end_seconds</code> on shots. Comparing only makes sense when the clips share a
				<code> camera</code> angle.
			</DbNote>
		</section>
	);
}

// ---------- "By player" view ----------

const TOURS = ["ATP", "WTA"] as const;
const HANDS = ["right", "left"] as const;
const BACKHANDS = ["one-handed", "two-handed"] as const;
const SERVES = ["platform", "pinpoint"] as const;

function PlayersView({ onOpen }: { onOpen: (slug: string) => void }) {
	const [tour, setTour] = useState<(typeof TOURS)[number] | null>(null);
	const [hand, setHand] = useState<(typeof HANDS)[number] | null>(null);
	const [bh, setBh] = useState<(typeof BACKHANDS)[number] | null>(null);
	const [serve, setServe] = useState<(typeof SERVES)[number] | null>(null);

	const players = PROTO_PLAYERS.filter(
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
				<DbNote>
					These facets come straight from <code>players</code> columns, so the hard-coded <code>filters[]</code>{" "}
					array goes away. <code>tour</code> (ATP/WTA) has no column yet. You could filter facets together (left-handed
					AND one-handed backhand), which a single filter can&apos;t do.
				</DbNote>
			</div>

			{players.length === 0 && <p className="text-muted-foreground">No players match.</p>}
			<div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-4">
				{players.map((p) => {
					const counts = SHOT_TYPES.map((t) => [t, PROTO_SHOTS.filter((s) => s.playerSlug === p.slug && s.type === t).length] as const);
					return (
						<button
							key={p.slug}
							onClick={() => onOpen(p.slug)}
							className="group overflow-hidden rounded-xl border border-border bg-card text-left transition-all hover:scale-[1.02] hover:shadow-lg"
						>
							<div className="relative aspect-square">
								<img src={p.image} alt={playerName(p)} className="h-full w-full object-cover" />
								<div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10">
									<h3 className="text-xl font-bold text-white">{playerName(p)}</h3>
									<p className="text-xs text-white/80">
										{p.country} · {p.tour}
									</p>
								</div>
							</div>
							<div className="flex flex-col gap-2 p-3">
								<div className="flex flex-wrap gap-1">
									<Tag>{p.hand === "left" ? "Lefty" : "Righty"}</Tag>
									<Tag>{p.backhand} BH</Tag>
									<Tag>{p.serve} serve</Tag>
								</div>
								<div className="flex gap-3 text-xs text-muted-foreground">
									{counts.map(([t, n]) => (
										<span key={t} className={cn(n === 0 && "opacity-40")}>
											<span className="font-semibold text-foreground">{n}</span> {SHORT[t]}
										</span>
									))}
								</div>
							</div>
						</button>
					);
				})}
			</div>
		</>
	);
}

// ---------- player panel ----------

function PlayerPanel({
	player,
	compare,
	toggleCompare,
	onBack,
}: {
	player: ProtoPlayer;
	compare: string[];
	toggleCompare: (id: string) => void;
	onBack: () => void;
}) {
	const shots = PROTO_SHOTS.filter((s) => s.playerSlug === player.slug);
	const available = SHOT_TYPES.filter((t) => shots.some((s) => s.type === t));
	const [type, setType] = useState<ShotType | "practice">(available[0]);
	const ofType = shots.filter((s) => s.type === type);
	const sessions = PROTO_SESSIONS.filter((s) => s.playerSlug === player.slug);
	const featuredId =
		type === "practice" ? sessions[0]?.youtubeId : (ofType.find((s) => s.isFeatured) ?? ofType[0])?.youtubeId;
	const [playing, setPlaying] = useState<string | null>(null);
	const selectTab = (t: ShotType | "practice") => {
		setType(t);
		setPlaying(null);
	};

	return (
		<div>
			<button onClick={onBack} className="mb-4 text-sm text-muted-foreground hover:text-foreground">
				← All players
			</button>

			<header className="mb-6 flex items-center gap-5">
				<img src={player.image} alt="" className="size-20 rounded-full object-cover" />
				<div>
					<h2 className="text-3xl font-bold text-foreground">{playerName(player)}</h2>
					<div className="mt-1 flex flex-wrap gap-1">
						<Tag>{player.country}</Tag>
						<Tag>{player.tour}</Tag>
						<Tag>{player.hand}-handed</Tag>
						<Tag>{player.forehand} FH grip</Tag>
						<Tag>{player.backhand} BH</Tag>
						<Tag>{player.serve} serve</Tag>
					</div>
				</div>
			</header>

			<div className="mb-4 flex flex-wrap gap-2">
				{SHOT_TYPES.map((t) => {
					const n = shots.filter((s) => s.type === t).length;
					return (
						<Chip key={t} active={type === t} onClick={() => n && selectTab(t)}>
							<span className={cn(n === 0 && "opacity-40")}>
								{cap(t)} <span className="opacity-60">{n}</span>
							</span>
						</Chip>
					);
				})}
				<Chip active={type === "practice"} onClick={() => sessions.length && selectTab("practice")}>
					<span className={cn(sessions.length === 0 && "opacity-40")}>
						Practice <span className="opacity-60">{sessions.length}</span>
					</span>
				</Chip>
			</div>

			{featuredId && (
				<div className="mb-6 max-w-4xl">
					<Embed id={playing ?? featuredId} />
					{type !== "practice" && (
						<DbNote>
							The hero clip is picked by <code>is_featured</code> (or a <code>sort_order</code>), so you control which
							clip leads each shot type instead of relying on insert order.
						</DbNote>
					)}
				</div>
			)}

			{type !== "practice" && (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
					{ofType.map((s) => (
						<ClipCard
							key={s.youtubeId}
							shot={s}
							compared={compare.includes(s.youtubeId)}
							onCompare={() => toggleCompare(s.youtubeId)}
							onPlay={() => setPlaying(s.youtubeId)}
						/>
					))}
				</div>
			)}

			{type === "practice" && (
				<section>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
						{sessions.map((s) => (
							<SessionCard
								key={s.youtubeId}
								session={s}
								active={(playing ?? featuredId) === s.youtubeId}
								onPlay={() => setPlaying(s.youtubeId)}
							/>
						))}
					</div>
					<DbNote>
						Stored in <code>shots</code> with <code>type = &apos;practice&apos;</code>, <code>subtype</code> = practice-set /
						hitting, and <code>variant</code> = surface. <code>videos</code> stays for real matches only. Partner, event
						and year aren&apos;t stored yet.
					</DbNote>
				</section>
			)}
		</div>
	);
}

function SessionCard({ session: s, active, onPlay }: { session: ProtoSession; active?: boolean; onPlay: () => void }) {
	return (
		<button
			onClick={onPlay}
			className={cn(
				"overflow-hidden rounded-xl border bg-card text-left transition-all hover:shadow-lg",
				active ? "border-primary ring-2 ring-primary" : "border-border",
			)}
		>
			<div
				className="h-32 bg-cover bg-center"
				style={{ backgroundImage: `url(https://img.youtube.com/vi/${s.youtubeId}/0.jpg)` }}
			/>
			<div className="p-3">
				<p className="text-sm font-medium text-foreground">{s.partner ? `with ${s.partner}` : "Hitting session"}</p>
				<p className="text-xs text-muted-foreground">{[s.event, s.year].filter(Boolean).join(" · ")}</p>
				<div className="mt-1 flex gap-1">
					<Tag>{s.kind}</Tag>
					<Tag>{s.surface}</Tag>
				</div>
			</div>
		</button>
	);
}

// ---------- "By shot" view (cross-player) ----------

function ShotsView({ compare, toggleCompare }: { compare: string[]; toggleCompare: (id: string) => void }) {
	const [type, setType] = useState<ShotType | "practice">("forehand");
	const [hand, setHand] = useState<(typeof HANDS)[number] | null>(null);
	const [bh, setBh] = useState<(typeof BACKHANDS)[number] | null>(null);
	const [speed, setSpeed] = useState<"slow" | "normal" | null>(null);
	const [camera, setCamera] = useState<"court-level" | "broadcast" | null>(null);

	const shots = useMemo(
		() =>
			PROTO_SHOTS.filter((s) => {
				const p = bySlug[s.playerSlug];
				return (
					s.type === type &&
					(!hand || p.hand === hand) &&
					(!bh || p.backhand === bh) &&
					(!speed || s.speed === speed) &&
					(!camera || s.camera === camera)
				);
			}),
		[type, hand, bh, speed, camera],
	);

	const groupByPlayer = <T extends { playerSlug: string }>(items: T[]) =>
		items.reduce<Record<string, T[]>>((acc, s) => {
			(acc[s.playerSlug] ??= []).push(s);
			return acc;
		}, {});
	const grouped = groupByPlayer(shots);
	const sessionsByPlayer = groupByPlayer(PROTO_SESSIONS.filter((s) => !hand || bySlug[s.playerSlug].hand === hand));
	const isPractice = type === "practice";

	return (
		<>
			<div className="mb-4 flex flex-wrap gap-2">
				{SHOT_TYPES.map((t) => (
					<Chip key={t} active={type === t} onClick={() => setType(t)}>
						{cap(t)} <span className="opacity-60">{PROTO_SHOTS.filter((s) => s.type === t).length}</span>
					</Chip>
				))}
				<Chip active={isPractice} onClick={() => setType("practice")}>
					Practice <span className="opacity-60">{PROTO_SESSIONS.length}</span>
				</Chip>
			</div>
			<div className="mb-6 flex flex-col gap-2">
				<Facet label="Plays" options={HANDS} value={hand} onChange={setHand} />
				{!isPractice && (
					<>
						{type === "backhand" && <Facet label="Backhand" options={BACKHANDS} value={bh} onChange={setBh} />}
						<Facet label="Speed" options={["slow", "normal"] as const} value={speed} onChange={setSpeed} />
						<Facet
							label="Camera"
							options={["court-level", "broadcast"] as const}
							value={camera}
							onChange={setCamera}
						/>
						<DbNote>
							This view queries <code>shots</code> joined to <code>players</code>, e.g.{" "}
							<code>GET /shots?type=backhand&amp;backhand=one-handed&amp;speed=slow</code>. Speed and camera are guessed
							from the titles right now. Storing them as columns (and generating the title from them) keeps filters
							reliable.
						</DbNote>
					</>
				)}
			</div>

			{isPractice &&
				Object.entries(sessionsByPlayer).map(([slug, list]) => (
					<section key={slug} className="mb-8">
						<h3 className="mb-3 text-lg font-semibold text-foreground">
							{playerName(bySlug[slug])} <span className="text-sm font-normal text-muted-foreground">{list.length}</span>
						</h3>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
							{list.map((s) => (
								<SessionCard
									key={s.youtubeId}
									session={s}
									onPlay={() => window.open(`https://youtu.be/${s.youtubeId}`, "_blank")}
								/>
							))}
						</div>
					</section>
				))}
			{isPractice && Object.keys(sessionsByPlayer).length === 0 && (
				<p className="text-muted-foreground">No practice sessions match.</p>
			)}

			{!isPractice && shots.length === 0 && <p className="text-muted-foreground">No clips match.</p>}
			{!isPractice && Object.entries(grouped).map(([slug, list]) => (
				<section key={slug} className="mb-8">
					<h3 className="mb-3 text-lg font-semibold text-foreground">
						{playerName(bySlug[slug])} <span className="text-sm font-normal text-muted-foreground">{list.length}</span>
					</h3>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
						{list.map((s) => (
							<ClipCard
								key={s.youtubeId}
								shot={s}
								compared={compare.includes(s.youtubeId)}
								onCompare={() => toggleCompare(s.youtubeId)}
								onPlay={() => window.open(`https://youtu.be/${s.youtubeId}`, "_blank")}
							/>
						))}
					</div>
				</section>
			))}
		</>
	);
}

// ---------- page ----------

export default function PlayersProto() {
	const [mode, setMode] = useState<"players" | "shots">("players");
	const [openSlug, setOpenSlug] = useState<string | null>(null);
	const [compare, setCompare] = useState<string[]>([]);

	const toggleCompare = (id: string) =>
		setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c.slice(-1), id]));

	return (
		<div className="h-[calc(100vh-64px)] overflow-auto bg-background px-4 py-8 sm:px-8 lg:px-16">
			<div className="mx-auto max-w-7xl">
				<div className="mb-2 inline-block rounded bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
					PROTOTYPE · amber boxes describe the DB change each feature needs
				</div>
				<div className="mb-6 flex flex-wrap items-end justify-between gap-4">
					<div>
						<h1 className="text-3xl font-bold text-foreground">Technique</h1>
						<p className="mt-1 text-muted-foreground">Browse by player, or compare one shot across players.</p>
					</div>
					<div className="flex rounded-full bg-muted p-1">
						{(["players", "shots"] as const).map((m) => (
							<button
								key={m}
								onClick={() => (setMode(m), setOpenSlug(null))}
								className={cn(
									"rounded-full px-4 py-1.5 text-sm font-medium",
									mode === m ? "bg-background text-foreground shadow" : "text-muted-foreground",
								)}
							>
								{m === "players" ? "By player" : "By shot"}
							</button>
						))}
					</div>
				</div>

				<CompareTray ids={compare} clear={() => setCompare([])} />

				{mode === "players" &&
					(openSlug ? (
						<PlayerPanel
							key={openSlug}
							player={bySlug[openSlug]}
							compare={compare}
							toggleCompare={toggleCompare}
							onBack={() => setOpenSlug(null)}
						/>
					) : (
						<PlayersView onOpen={setOpenSlug} />
					))}
				{mode === "shots" && <ShotsView compare={compare} toggleCompare={toggleCompare} />}
			</div>
		</div>
	);
}
