import Chip from "./Chip";
import { cap } from "./constants";

/** Toggleable facet group. A value of null means "any". */
export default function Facet<T extends string>({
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
