export default function Tag({ children }: { children: React.ReactNode }) {
	return <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{children}</span>;
}
