import { useEffect, useRef } from "react";

export function useNotifications() {
  const permissionRef = useRef<NotificationPermission>("default");

  const requestPermission = async () => {
    if (!("Notification" in window)) return false;
    const permission = await Notification.requestPermission();
    permissionRef.current = permission;
    return permission === "granted";
  };

  const scheduleNotifications = (
    logs: Array<{
      log: { id: string; status: string; scheduledAt: string | number | Date };
      medication: { name: string; dosage: string; unit: string };
    }>
  ) => {
    if (!("Notification" in window) || Notification.permission !== "granted") return;

    const now = Date.now();
    logs.forEach(({ log, medication }) => {
      if (log.status !== "pending") return;
      const scheduledTime = new Date(log.scheduledAt).getTime();
      const delay = scheduledTime - now;

      // Only schedule future notifications (within next 24h)
      if (delay > 0 && delay < 24 * 60 * 60 * 1000) {
        setTimeout(() => {
          new Notification(`Время принять ${medication.name}`, {
            body: `Дозировка: ${medication.dosage} ${medication.unit}`,
            icon: "/favicon.ico",
            tag: log.id,
          });
        }, delay);
      }
    });
  };

  return { requestPermission, scheduleNotifications, permissionRef };
}
