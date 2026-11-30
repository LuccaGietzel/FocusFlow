import { useCallback, useState } from "react";

export function useWebNotification() {
	const isSupported = typeof window !== "undefined" && "Notification" in window;

	const [permission, setPermission] = useState<NotificationPermission>(
		isSupported ? Notification.permission : "denied",
	);

	const requestPermission =
		useCallback(async (): Promise<NotificationPermission> => {
			if (!isSupported) return "denied";

			const result = await Notification.requestPermission();
			setPermission(result);
			return result;
		}, [isSupported]);

	const sendNotification = useCallback(
		async (
			title: string,
			options?: NotificationOptions,
		): Promise<Notification | null> => {
			if (!isSupported) {
				console.warn("Web Notifications are not supported in this browser.");
				return null;
			}

			// Check browser's actual permission directly instead of relying on stale state
			if (Notification.permission === "granted") {
				const notification = new Notification(title, options);

				notification.onclick = () => {
					window.focus();
					notification.close();
				};

				return notification;
			}

			console.warn("Notification permission not granted.");
			return null;
		},
		[isSupported],
	);

	return { isSupported, permission, requestPermission, sendNotification };
}
