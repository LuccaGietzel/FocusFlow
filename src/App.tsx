import Header from "./components/Header";
import Settings from "./components/Settings";
import Timer from "./components/Timer";
import ToDoList from "./components/ToDoList";
import { SettingsProvider } from "./context/SettingsContext";

function App() {
	return (
		<>
			<Header />
			<SettingsProvider>
				<Settings />
				<Timer />
			</SettingsProvider>
			<ToDoList />
		</>
	);
}

export default App;
