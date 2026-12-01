import { faForwardStep } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useRef, useState } from "react";
import alarm from "../assets/alarm.mp3";
import { useSettings } from "../context/SettingsContext";
import { useWebNotification } from "../hooks/useWebNotification";

export default function Timer() {
	const { requestPermission, sendNotification } = useWebNotification();
	const alarmSoundRef = useRef(new Audio(alarm));

	const [isRunning, setIsRunning] = useState(false);
	const [isWorkTime, setIsWorkTime] = useState(true);
	const { workTimeMinutes, breakTimeMinutes } = useSettings();
	const [timeLeft, setTimeLeft] = useState(workTimeMinutes);

	// 1. Tick down every second while running
	useEffect(() => {
		if (!isRunning) {
			document.title = "Focus Flow";
			return;
		}

		const intervalId = setInterval(() => {
			setTimeLeft((prev) => Math.max(0, prev - 1 / 60));
		}, 1000);

		return () => clearInterval(intervalId);
	}, [isRunning]);

	useEffect(() => {
		if (isWorkTime) {
			setIsRunning(false);
			setTimeLeft(workTimeMinutes);
		}
	}, [workTimeMinutes]);

	useEffect(() => {
		if (!isWorkTime) {
			setIsRunning(false);
			setTimeLeft(breakTimeMinutes);
		}
	}, [breakTimeMinutes]);

	// 2. Trigger notification, audio, and mode swap cleanly when timeLeft hits 0
	useEffect(() => {
		if (!isRunning || timeLeft > 0) return;

		sendNotification(isWorkTime ? "Work time over!" : "Break over!", {
			body: isWorkTime ? "Enjoy your break!" : "Time to work hard.",
		});

		alarmSoundRef.current.currentTime = 0;
		alarmSoundRef.current
			.play()
			.catch((err) => console.log("Audio play blocked:", err));

		const nextIsWork = !isWorkTime;
		setIsWorkTime(nextIsWork);
		setTimeLeft(nextIsWork ? workTimeMinutes : breakTimeMinutes);
	}, [timeLeft, isRunning, isWorkTime, sendNotification]);

	async function handleStartPause() {
		if (!isRunning) {
			await requestPermission();
		}
		setIsRunning((prev) => !prev);
	}

	function formatTimeLeft() {
		const minutes = String(Math.floor(Math.max(timeLeft, 0)));
		const seconds = String(Math.floor(Math.max((timeLeft * 60) % 60, 0)));
		const formatted =
			minutes !== "0" ? `${minutes}:${seconds.padStart(2, "0")}` : seconds;

		if (isRunning) {
			document.title = `${formatted} - ${isWorkTime ? "Keep up the hard work!" : "Enjoy your break!"}`;
		}
		return formatted;
	}

	return (
		<div className="flex items-center justify-center">
			<div className="flex flex-col items-center rounded-2xl bg-rose-300 px-15 py-12 shadow-2xl">
				<div className="inline-flex items-center justify-center gap-2 pb-3">
					<p className="h-fit pb-1.5 text-2xl text-white">
						{isWorkTime ? "Work Time" : "Break Time"}
					</p>
					<button
						type="button"
						onClick={() => {
							const nextIsWork = !isWorkTime;
							setIsWorkTime(nextIsWork);
							setTimeLeft(nextIsWork ? workTimeMinutes : breakTimeMinutes);
							setIsRunning(false);
						}}
					>
						<FontAwesomeIcon
							icon={faForwardStep}
							className="cursor-pointer text-xl text-white hover:text-gray-300"
						/>
					</button>
				</div>

				<p className="min-w-[5ch] text-center font-sans text-9xl font-bold text-white text-shadow-2xs">
					{formatTimeLeft()}
				</p>
				<button
					type="button"
					onClick={handleStartPause}
					className="mt-3 h-fit w-fit cursor-pointer rounded-xl bg-white px-10 py-3 text-2xl text-rose-600 drop-shadow-lg transition-all hover:scale-105 active:scale-107"
				>
					{isRunning ? "Pause" : "Start"}
				</button>
			</div>
		</div>
	);
}
