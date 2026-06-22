import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useNotifications } from "../hooks/use-notifications";
import { useEffect, useState } from "react";
import { CheckCircle, XCircle, Clock, Bell, BellOff, AlertTriangle } from "lucide-react";

type LogEntry = {
  log: {
    id: string;
    status: string;
    scheduledAt: string | number | Date;
    takenAt?: string | null;
  };
  medication: { id: string; name: string; dosage: string; unit: string; color: string };
  schedule: { id: string; time: string };
};

function formatTime(dt: string | number | Date) {
  return new Date(dt).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}

function todayLabel() {
  return new Date().toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" });
}

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const { requestPermission, scheduleNotifications } = useNotifications();
  const [notifGranted, setNotifGranted] = useState(
    typeof Notification !== "undefined" ? Notification.permission === "granted" : false
  );

  // Generate today's logs first, then fetch
  const generate = useMutation({
    mutationFn: async () => {
      const res = await api["intake-logs"]["generate-today"].$post();
      return res.json();
    },
  });

  useEffect(() => {
    generate.mutate(undefined, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["today-logs"] }),
    });
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["today-logs"],
    queryFn: async () => {
      const res = await api["intake-logs"]["today"].$get();
      return res.json();
    },
  });

  useEffect(() => {
    if (data?.logs && notifGranted) {
      scheduleNotifications(data.logs as LogEntry[]);
    }
  }, [data, notifGranted]);

  const markMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "taken" | "missed" }) => {
      const res = await api["intake-logs"][":id"]["mark"].$post({
        param: { id },
        json: { status },
      });
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["today-logs"] }),
  });

  const logs = (data?.logs ?? []) as LogEntry[];
  const taken = logs.filter((l) => l.log.status === "taken").length;
  const missed = logs.filter((l) => l.log.status === "missed").length;
  const pending = logs.filter((l) => l.log.status === "pending").length;
  const progress = logs.length > 0 ? Math.round((taken / logs.length) * 100) : 0;

  const handleNotifPermission = async () => {
    const granted = await requestPermission();
    setNotifGranted(granted);
  };

  return (
    <div className="animate-fade-in-up space-y-8">
      {/* Hero */}
      <div
        className="rounded-2xl p-8 relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #0d1a1a 0%, #0f0f1a 50%, #12121f 100%)",
          border: "1px solid var(--border)",
        }}
      >
        <div
          className="absolute inset-0 opacity-10"
          style={{ background: "radial-gradient(ellipse at top left, var(--accent-teal) 0%, transparent 70%)" }}
        />
        <div className="relative">
          <p style={{ color: "var(--text-secondary)", fontSize: 13, marginBottom: 4, textTransform: "capitalize" }}>
            {todayLabel()}
          </p>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, fontWeight: 800, margin: "0 0 24px" }}>
            Расписание на сегодня
          </h1>

          {/* Stats */}
          <div className="flex gap-6 flex-wrap">
            {[
              { label: "Принято", value: taken, color: "#22c55e" },
              { label: "Пропущено", value: missed, color: "#ef4444" },
              { label: "Ожидает", value: pending, color: "#14b8a6" },
              { label: "Всего", value: logs.length, color: "#9090a8" },
            ].map(({ label, value, color }) => (
              <div key={label}>
                <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
                <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Progress bar */}
          {logs.length > 0 && (
            <div className="mt-6">
              <div className="flex justify-between mb-2">
                <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>Прогресс дня</span>
                <span style={{ fontSize: 12, color: "var(--accent-teal)", fontWeight: 600 }}>{progress}%</span>
              </div>
              <div style={{ background: "var(--border)", borderRadius: 999, height: 6, overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${progress}%`,
                    background: "var(--accent-teal)",
                    borderRadius: 999,
                    transition: "width 0.6s ease",
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Notification banner */}
      {!notifGranted && (
        <div
          className="flex items-center justify-between p-4 rounded-xl"
          style={{ background: "rgba(139, 92, 246, 0.1)", border: "1px solid rgba(139, 92, 246, 0.3)" }}
        >
          <div className="flex items-center gap-3">
            <BellOff size={18} style={{ color: "#8b5cf6" }} />
            <span style={{ fontSize: 14, color: "var(--text-primary)" }}>
              Включите уведомления, чтобы не пропустить приём
            </span>
          </div>
          <button className="btn btn-secondary" style={{ borderColor: "#8b5cf6", color: "#8b5cf6", fontSize: 13 }} onClick={handleNotifPermission}>
            <Bell size={14} /> Включить
          </button>
        </div>
      )}

      {/* Schedule list */}
      <div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, marginBottom: 16 }}>
          Приёмы
        </h2>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton" style={{ height: 80 }} />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="card text-center py-12">
            <Clock size={40} style={{ color: "var(--text-secondary)", margin: "0 auto 16px" }} />
            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
              На сегодня нет запланированных приёмов
            </p>
            <a href="/medications" className="btn btn-primary" style={{ marginTop: 16, display: "inline-flex" }}>
              Добавить лекарство
            </a>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map(({ log, medication, schedule }, i) => (
              <div
                key={log.id}
                className="card flex items-center justify-between gap-4"
                style={{ animationDelay: `${i * 50}ms`, opacity: log.status === "taken" ? 0.7 : 1 }}
              >
                <div className="flex items-center gap-4">
                  {/* Color dot */}
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ background: medication.color }}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span style={{ fontWeight: 600, fontSize: 15 }}>{medication.name}</span>
                      <span style={{ color: "var(--text-secondary)", fontSize: 13 }}>
                        {medication.dosage} {medication.unit}
                      </span>
                    </div>
                    <div style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 2 }}>
                      {formatTime(log.scheduledAt)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {log.status === "taken" ? (
                    <span className="badge badge-taken">
                      <CheckCircle size={12} /> Принято
                    </span>
                  ) : log.status === "missed" ? (
                    <span className="badge badge-missed">
                      <XCircle size={12} /> Пропущено
                    </span>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        className="btn btn-primary"
                        style={{ padding: "6px 14px", fontSize: 13 }}
                        disabled={markMutation.isPending}
                        onClick={() => markMutation.mutate({ id: log.id, status: "taken" })}
                      >
                        <CheckCircle size={14} /> Принято
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ padding: "6px 14px", fontSize: 13 }}
                        disabled={markMutation.isPending}
                        onClick={() => markMutation.mutate({ id: log.id, status: "missed" })}
                      >
                        <XCircle size={14} /> Пропустить
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Missed alert */}
      {missed > 0 && (
        <div
          className="flex items-center gap-3 p-4 rounded-xl"
          style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)" }}
        >
          <AlertTriangle size={18} style={{ color: "#ef4444", flexShrink: 0 }} />
          <span style={{ fontSize: 14, color: "var(--text-primary)" }}>
            У вас <strong style={{ color: "#ef4444" }}>{missed}</strong> пропущенных доз сегодня.{" "}
            <a href="/history" style={{ color: "var(--accent-teal)", textDecoration: "none" }}>Посмотреть историю →</a>
          </span>
        </div>
      )}
    </div>
  );
}
