import { createContext, type ReactNode, useContext, useState } from "react";

// 1. Define the shape of your shared settings
interface SettingsContextType {
	workTimeMinutes: number;
	setWorkTimeMinutes: (minutes: number) => void;
	breakTimeMinutes: number;
	setBreakTimeMinutes: (minutes: number) => void;
}

// 2. Create the context with an undefined default
const SettingsContext = createContext<SettingsContextType | undefined>(
	undefined,
);

// 3. Create the Provider component
interface SettingsProviderProps {
	children: ReactNode;
}

export function SettingsProvider({ children }: SettingsProviderProps) {
	const [workTimeMinutes, setWorkTimeMinutes] = useState<number>(25); // Default 25 mins
	const [breakTimeMinutes, setBreakTimeMinutes] = useState<number>(5); // Default 5 mins

	return (
		<SettingsContext.Provider
			value={{
				workTimeMinutes,
				setWorkTimeMinutes,
				breakTimeMinutes,
				setBreakTimeMinutes,
			}}
		>
			{children}
		</SettingsContext.Provider>
	);
}

// 4. Create a custom hook for easy, type-safe consumption
export function useSettings() {
	const context = useContext(SettingsContext);
	if (!context) {
		throw new Error("useSettings must be used within a SettingsProvider");
	}
	return context;
}
