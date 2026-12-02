import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import celebration from "../assets/celebration.mp3";

type Task = {
	id: `${string}-${string}-${string}-${string}-${string}`;
	information: string;
	completed: boolean;
};

export default function ToDoList() {
	const [tasks, setTasks] = useState<Task[]>(loadTasks());
	const sortedTasks = [...tasks].sort(
		(a, b) => Number(a.completed) - Number(b.completed),
	);

	const [newTaskInformation, setNewTaskInformation] = useState("");

	const celebrationSoundRef = useRef(new Audio(celebration));
	const tasksCompleted = tasks.filter((t) => t.completed).length;
	const tasksCompletedPercentage =
		tasks.length > 0 ? (tasksCompleted * 100) / tasks.length : 0;

	function toggleTask(id: Task["id"]) {
		setTasks((t) => {
			const updatedTask = t.find((t) => t.id === id);
			if (!updatedTask) return t;

			const toggled = { ...updatedTask, completed: !updatedTask.completed };
			const remaining = t.filter((t) => t.id !== id);

			return toggled.completed
				? [...remaining, toggled]
				: [toggled, ...remaining];
		});
	}

	function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
		setNewTaskInformation(event.currentTarget.value);
	}

	function addTask(event: React.SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!newTaskInformation.trim()) return;

		const newTask: Task = {
			id: crypto.randomUUID(),
			information: newTaskInformation,
			completed: false,
		};

		setTasks((t) => [...t, newTask]);
		setNewTaskInformation("");
	}

	function deleteTask(id: `${string}-${string}-${string}-${string}-${string}`) {
		setTasks(tasks.filter((task) => task.id !== id));
	}

	useEffect(() => {
		localStorage.setItem("TASKS", JSON.stringify(tasks));
	}, [tasks]);

	function loadTasks(): Task[] {
		const taskJSON = localStorage.getItem("TASKS");
		if (taskJSON == null) return [];
		return JSON.parse(taskJSON);
	}

	useEffect(() => {
		if (tasksCompletedPercentage === 100) {
			celebrationSoundRef.current.currentTime = 0;
			celebrationSoundRef.current
				.play()
				.catch((err) => console.log("Audio play blocked:", err));
		}
	}, [tasksCompletedPercentage]);

	return (
		<div className="mt-20 mb-60 flex flex-col items-center sm:mb-40">
			<h1 className="mb-3 text-4xl font-bold text-rose-300">Tasks</h1>

			<div className="mb-3 h-5 w-[30ch] overflow-hidden rounded-2xl border bg-white sm:w-[45ch]">
				<div
					className="h-full bg-green-500 transition-all duration-300"
					style={{ width: `${tasksCompletedPercentage}%` }}
				></div>
			</div>

			<ol>
				{sortedTasks.map((task) => (
					<li
						className="flex w-[25ch] justify-between border-b p-3 text-2xl text-rose-300 sm:w-[35ch]"
						key={task.id}
					>
						<div className="flex flex-row items-center gap-1 sm:gap-3">
							<input
								type="checkbox"
								checked={task.completed}
								className="peer h-6 w-6 cursor-pointer appearance-none rounded-full border checked:bg-red-300"
								onChange={() => toggleTask(task.id)}
							/>
							<p className="max-w-[15ch] font-semibold wrap-break-word decoration-[1.5] peer-checked:line-through sm:max-w-[25ch]">
								{task.information}
							</p>
						</div>

						<button
							className="cursor-pointer text-gray-950 hover:text-gray-600"
							type="button"
							onClick={() => deleteTask(task.id)}
						>
							<FontAwesomeIcon icon={faTrash} />
						</button>
					</li>
				))}
			</ol>

			<form className="mt-3 flex p-3" onSubmit={addTask}>
				<input
					className="text-2xl focus:outline-none"
					type="text"
					placeholder="Enter a task..."
					value={newTaskInformation}
					onChange={handleInputChange}
				/>
				<button
					type="submit"
					className="cursor-pointer text-4xl hover:text-gray-600"
				>
					+
				</button>
			</form>
		</div>
	);
}
