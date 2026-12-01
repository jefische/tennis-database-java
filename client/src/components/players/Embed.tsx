export default function Embed({ id }: { id: string }) {
	return (
		<div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
			<iframe
				key={id}
				title="YouTube video player"
				className="absolute inset-0 h-full w-full"
				src={`https://www.youtube.com/embed/${id}?loop=1&playlist=${id}&mute=1`}
				allow="autoplay; encrypted-media; picture-in-picture"
				allowFullScreen
			/>
		</div>
	);
}
