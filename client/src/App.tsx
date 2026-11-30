import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import Landing from "./pages/Landing.tsx";
import Home from "./pages/Home.tsx";
import Archive from "./pages/Archive";
import Players from "./pages/Players";
import PlayerShotDetail from "./pages/PlayerShotDetail";
import PlayerDetail from "./pages/PlayerDetail";
import MatchView from "./pages/MatchView";
// import Draws from "./pages/Draws";
import FAQ from "./pages/FAQ";
import Profile from "./pages/Profile";
import PlayersProto from "./pages/prototype/PlayersProto"; // PROTOTYPE — remove when done
import Navbar from "./components/Navbar";
import { NavbarProps } from "@/types";
import { useStore } from "./hooks/useStore";
import { Toaster } from "./components/ui/sonner";
// bootstrap was used for the initial form and button components
// these components still exist in the codebase as a legacy reference
// the package and import remain in case of a review of the older components
// import "bootstrap/dist/css/bootstrap.min.css";

function NavbarLayout({ darkMode, setDarkMode }: NavbarProps) {
	return (
		<>
			<Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
			<Outlet />
			<Toaster />
		</>
	);
}
export default function App() {
	const setUser = useStore((s) => s.setUser);
	const [darkMode, setDarkMode] = useState<boolean>(() => localStorage.getItem("theme") !== "light");

	useEffect(() => {
		document.documentElement.classList.toggle("dark", darkMode);
		localStorage.setItem("theme", darkMode ? "dark" : "light");
	}, [darkMode]);

	useEffect(() => {
		const token = localStorage.getItem("token");
		if (token) {
			// decode the payload to get username/role
			const payload = JSON.parse(atob(token.split(".")[1]));
			setUser({ username: payload.sub, role: payload.role, token });
		}
	}, []);
	return (
		<>
			<BrowserRouter>
				<Routes>
					<Route path="/" element={<Landing />} />
					<Route element={<NavbarLayout darkMode={darkMode} setDarkMode={setDarkMode} />}>
						<Route path="/home" element={<Home />} />
						<Route path="/archive" element={<Archive />} />
						<Route path="/players" element={<Players />} />
						<Route path="/players/:slug/:videoId" element={<PlayerShotDetail />} />
						<Route path="/players/:slug" element={<PlayerDetail />} />
						<Route path="/matches/:slugAndId" element={<MatchView />} />
						{/* <Route path="/draws" element={<Draws />} /> */}
						<Route path="/faq" element={<FAQ />} />
						<Route path="/profile" element={<Profile />} />
						<Route path="/proto/players" element={<PlayersProto />} />
					</Route>
				</Routes>
			</BrowserRouter>
		</>
	);
}
