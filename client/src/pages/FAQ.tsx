import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const faqs = [
	{
		question: "What is The Tennis Archive?",
		answer: "The Tennis Archive is a curated video database of full length professional tennis matches. Browse full matches from major tournaments, organized by event, year, round, and player.",
	},
	{
		question: "Is the archive free to use?",
		answer: "Yes, all content in the archive is completely free. Matches are sourced from copyright friendly videos on YoutTube. Future enchancements such as adding favorites or engaging with chat features will require account sign up.",
	},
	{
		question: "Can I add my own match videos?",
		answer: "Not currently. Please use the form below to suggest matches to add to the archive. Make sure to include the Youtube link.",
	},
	{
		question: "How do I search for a specific match?",
		answer: "Use the search bar at the top of the Match Archives page to find matches by player name, tournament, or year. You can also use the sidebar filters to narrow results by tournament and year.",
	},

	// {
	// 	question: "Can I add my own match videos?",
	// 	answer: "Registered users can submit YouTube links to add matches to the archive. Simply log in, click the Add Video card, and fill out the match details including tournament, year, round, and players.",
	// },

	{
		question: "What tournaments are available?",
		answer: "The archive includes matches from Grand Slams (Australian Open, Roland Garros, Wimbledon, US Open), Masters 1000 events, ATP Finals, and other notable tournaments. New events are added regularly.",
	},
	{
		question: "What is the AI-generated match summary?",
		answer: "Each match includes an AI-generated summary that provides a brief overview of the match highlights, key moments, and outcome. Note that these summaries can sometimes be inaccurate as results are based on LLM interpretation of video transcripts. If you notice an inaccuracy in a reported outcome or score, please let us know in the contact form below.",
	},
	{
		question: "What is the Player Shots section?",
		answer: "The Player Shots section features short clips of individual player techniques — forehands, backhands, serves, volleys, and more. We're actively adding new players and expanding the video library, so check back often for new content.",
	},
];

export default function FAQ() {
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [question, setQuestion] = useState("");
	const formRef = useRef<HTMLDivElement>(null);
	const questionRef = useRef<HTMLTextAreaElement>(null);
	const { hash } = useLocation();

	// /faq#suggest (e.g. the landing page footer) jumps straight to the form.
	// The page scrolls inside its own container, so the browser's native hash scroll doesn't apply.
	useEffect(() => {
		if (hash !== "#suggest") return;
		formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
		questionRef.current?.focus({ preventScroll: true });
	}, [hash]);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!question.trim()) return;
		fetch(`${import.meta.env.VITE_API_URL}/contact`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({ name: `${name}`, email: `${email}`, message: `${question}` }),
		})
			.then((response) => {
				if (response.ok) {
					toast.success("Question submitted! We'll get back to you soon.");
					setName("");
					setEmail("");
					setQuestion("");
				}
			})
			.catch((error) => console.error(error));
	};
	useDocumentTitle("The Tennis Archive | Frequently Asked Questions");
	useDocumentMeta("Frequently Asked Questions");

	return (
		<div className="h-[calc(100%-64px)] overflow-y-auto scrollbar-custom">
			<div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
				{/* Header */}
				<div className="text-center mb-12">
					<h1 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
						Frequently Asked Questions
					</h1>
					<p className="mt-3 text-muted-foreground text-lg">
						Everything you need to know about The Tennis Archive.
					</p>
				</div>

				{/* FAQ Cards */}
				<div className="space-y-4 mb-16">
					{faqs.map((faq, i) => (
						<div
							key={i}
							className="rounded-lg border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
						>
							<h2 className="text-xl font-semibold text-card-foreground">{faq.question}</h2>
							<p className="mt-2 text-base leading-relaxed text-muted-foreground">{faq.answer}</p>
						</div>
					))}
				</div>

				{/* Divider */}
				<div className="relative mb-12">
					<div className="absolute inset-0 flex items-center">
						<div className="w-full border-t border-border" />
					</div>
					<div className="relative flex justify-center">
						<span className="bg-background px-4 text-md text-muted-foreground">
							Still have questions or feedback?
						</span>
					</div>
				</div>

				{/* Submit a Question Form */}
				<div
					id="suggest"
					ref={formRef}
					className="scroll-mt-6 rounded-lg border border-border bg-card p-6 sm:p-8 shadow-sm mb-12"
				>
					<h2 className="text-xl font-semibold text-card-foreground mb-1">
						Ask a Question or Provide Feedback
					</h2>
					<p className="text-sm text-muted-foreground mb-6">
						Send us your question and we'll get back to you.
					</p>

					<form onSubmit={handleSubmit} className="space-y-5">
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="faq-name" className="text-base">
									Name
								</Label>
								<Input
									id="faq-name"
									placeholder="Your name"
									className="text-base"
									value={name}
									onChange={(e) => setName(e.target.value)}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="faq-email" className="text-base">
									Email
								</Label>
								<Input
									id="faq-email"
									type="email"
									placeholder="you@example.com"
									className="text-base"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
								/>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="faq-question" className="text-base">
								Question
							</Label>
							<textarea
								id="faq-question"
								ref={questionRef}
								rows={4}
								placeholder="What would you like to know?"
								value={question}
								onChange={(e) => setQuestion(e.target.value)}
								className="w-full rounded-md border border-input bg-background px-3 py-2 md:text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
								required
							/>
						</div>

						<Button type="submit" className="w-full sm:w-auto cursor-pointer">
							Submit Question
						</Button>
					</form>
				</div>
			</div>
		</div>
	);
}
