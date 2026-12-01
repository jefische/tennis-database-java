import { cn } from "@/lib/utils";

export default function Chip({
	active,
	disabled,
	onClick,
	children,
}: {
	active?: boolean;
	disabled?: boolean;
	onClick?: () => void;
	children: React.ReactNode;
}) {
	return (
		<button
			onClick={onClick}
			disabled={disabled}
			className={cn(
				"cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed",
				active
					? "bg-foreground text-background hover:bg-foreground/85"
					: "bg-muted text-muted-foreground hover:bg-foreground/10 hover:text-foreground disabled:hover:bg-muted disabled:hover:text-muted-foreground",
			)}
		>
			{children}
		</button>
	);
}
