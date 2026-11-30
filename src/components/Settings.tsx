import { faGear } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState } from "react";
import { useSettings } from "../context/SettingsContext";

export default function Settings() {
	const [isOpen, setIsOpen] = useState(false);

	const {
		workTimeMinutes,
		breakTimeMinutes,
		setBreakTimeMinutes,
		setWorkTimeMinutes,
	} = useSettings();

	const [newWorkTimeMinutes, setNewWorkTimeMinutes] = useState(workTimeMinutes);
	const [newBreakTimeMinutes, setNewBreakTimeMinutes] =
		useState(workTimeMinutes);

	function handleNewWorkTimeChange(e: React.ChangeEvent<HTMLInputElement>) {
		setNewWorkTimeMinutes(Number(e.currentTarget.value));
	}

	function handleNewBreakTimeChange(e: React.ChangeEvent<HTMLInputElement>) {
		setNewBreakTimeMinutes(Number(e.currentTarget.value));
	}

	// Close drawer when pressing the Escape key
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setIsOpen(false);
		};
		if (isOpen) window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isOpen]);

	const handleSave = (e: React.FormEvent) => {
		e.preventDefault();
		// Add your save logic / API call here
		if (newWorkTimeMinutes) {
			setWorkTimeMinutes(newWorkTimeMinutes);
		}
		if (newBreakTimeMinutes) {
			setBreakTimeMinutes(newBreakTimeMinutes);
		}

		setIsOpen(false);
	};

	return (
		<>
			{/* Fixed Top-Left Toggle Button */}
			<button
				type="button"
				onClick={() => setIsOpen((prev) => !prev)}
				aria-expanded={isOpen}
				aria-label={isOpen ? "Close settings" : "Open settings"}
				className="fixed top-2.5 left-3 z-20 cursor-pointer text-3xl hover:text-gray-400"
			>
				<FontAwesomeIcon icon={faGear} />
			</button>

			{/* Accessible Backdrop Button */}
			<button
				type="button"
				onClick={() => setIsOpen(false)}
				aria-label="Close settings"
				tabIndex={isOpen ? 0 : -1}
				className={`fixed inset-0 z-40 h-full w-full cursor-default bg-black/50 transition-opacity duration-300 ${
					isOpen ? "opacity-100" : "pointer-events-none opacity-0"
				}`}
			/>

			{/* Left-Side Settings Drawer */}
			<aside
				aria-hidden={!isOpen}
				className={`fixed top-0 left-0 z-50 flex h-full w-80 flex-col bg-white shadow-xl transition-transform duration-300 ease-in-out sm:w-96 ${
					isOpen ? "translate-x-0" : "-translate-x-full"
				}`}
			>
				{/* 1. Header */}
				<div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
					<h2 className="text-lg font-semibold text-gray-900">Settings</h2>
					<button
						type="button"
						onClick={() => setIsOpen(false)}
						aria-label="Close settings"
						className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
					>
						✕
					</button>
				</div>

				{/* 2. Scrollable Form Body */}
				<form
					onSubmit={handleSave}
					className="flex flex-1 flex-col overflow-hidden"
				>
					<div className="flex-1 space-y-6 overflow-y-auto p-6">
						{/* Set work time */}
						<label className="flex cursor-pointer items-center justify-between">
							<div>
								<p className="font-medium text-gray-900">Work Time</p>
								<p className="text-sm text-gray-500">
									Set the length in minutes of work time sessions
								</p>
							</div>
							<input
								placeholder={`${workTimeMinutes}`}
								type="number"
								onChange={handleNewWorkTimeChange}
								className="w-20 rounded border-gray-300 text-2xl text-rose-300 focus:outline-none"
							/>
						</label>

						{/* Set break time */}
						<label className="flex cursor-pointer items-center justify-between">
							<div>
								<p className="font-medium text-gray-900">Break Time</p>
								<p className="text-sm text-gray-500">
									Set the length in minutes of break time sessions
								</p>
							</div>
							<input
								placeholder={`${breakTimeMinutes}`}
								type="number"
								onChange={handleNewBreakTimeChange}
								className="w-20 rounded border-gray-300 text-2xl text-rose-300 focus:outline-none"
							/>
						</label>
					</div>

					{/* 3. Sticky Footer */}
					<div className="flex justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
						<button
							type="button"
							onClick={() => setIsOpen(false)}
							className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
						>
							Cancel
						</button>
						<button
							type="submit"
							className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
						>
							Save Changes
						</button>
					</div>
				</form>
			</aside>
		</>
	);
}
