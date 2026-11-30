import { faForwardStep } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useRef, useState } from "react";
import alarm from "../assets/alarm.mp3";
import { useWebNotification } from "../hooks/useWebNotification";

export default function Timer() {
	const { requestPermission, sendNotification } = useWebNotification();
	const alarmSoundRef = useRef(new Audio(alarm));

	const [isRunning, setIsRunning] = useState(false);
	const [isWorkTime, setIsWorkTime] = useState(true);

	const totalSeconds = isWorkTime ? 1500 : 15;
	const [timeLeft, setTimeLeft] = useState(totalSeconds);

	const intervalIdRef = useRef<ReturnType<typeof setInterval> | null>(null);

	// Reset time left when work/break mode changes manually via buttons
	useEffect(() => {
		setTimeLeft(isWorkTime ? 1500 : 15);
	}, [isWorkTime]);

	useEffect(() => {
		if (!isRunning) {
			document.title = "Focus Flow";
			return;
		}

		intervalIdRef.current = setInterval(() => {
			setTimeLeft((prev) => {
				if (prev <= 1) {
					console.log("Timer hit zero, switching modes!");

					// Send browser notification if permission is granted
					if (Notification.permission === "granted") {
						sendNotification(isWorkTime ? "Work time over!" : "Break over!", {
							body: isWorkTime ? "Enjoy your break!" : "Time to work hard.",
							tag: "focus-flow-timer",
						});
					}

					// Play alarm sound once
					alarmSoundRef.current.currentTime = 0;
					alarmSoundRef.current
						.play()
						.catch((err) => console.log("Audio play blocked:", err));

					// Toggle mode and instantly set the new duration so it keeps counting down
					const nextIsWork = !isWorkTime;
					setIsWorkTime(nextIsWork);
					return nextIsWork ? 1500 : 15;
				}
				return prev - 1;
			});
		}, 1000);

		return () => {
			if (intervalIdRef.current !== null) {
				clearInterval(intervalIdRef.current);
			}
		};
	}, [isRunning, isWorkTime, sendNotification]);

	async function handleStartPause() {
		if (!isRunning) {
			await requestPermission();
		}
		setIsRunning((prev) => !prev);
	}

	function formatTimeLeft() {
		const minutes = String(Math.floor(timeLeft / 60));
		const seconds = String(timeLeft % 60);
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
							setIsWorkTime(!isWorkTime);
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
