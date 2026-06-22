import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { CheckCircle, XCircle, Clock, AlertTriangle } from "lucide-react";
import { useState } from "react";

type LogEntry = {
  log: {
    id: string;
    status: string;
    scheduledAt: string | number | Date;
    takenAt?: string | null;
  };
  medication: { id: string; name: string; dosage: string; unit: string; color: string };
};

function formatDateTime(dt: string | number | Date) {
  return new Date(dt).toLocaleString("ru-RU", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });
}

function groupByDate(logs: LogEntry[]) {
  const groups: Record<string, LogEntry[]> = {};
  logs.forEach((entry) => {
    const date = new Date(entry.log.scheduledAt).toLocaleDateString("ru-RU", {
      weekday: "long", day: "numeric", month: "long",
    });
    if (!groups[date]) groups[date] = [];
    groups[date].push(entry);
  });
  return groups;
}

export default function HistoryPage() {
  const [tab, setTab] = useState<"all" | "missed">("all");

  const { data: histData, isLoading: histLoading } = useQuery({
    queryKey: ["history"],
    queryFn: async () => (await api["intake-logs"]["history"].$get()).json(),
  });

  const { data: missedData, isLoading: missedLoading } = useQuery({
    queryKey: ["missed"],
    queryFn: async () => (await api["intake-logs"]["missed"].$get()).json(),
  });

  const allLogs = (histData?.logs ?? []) as LogEntry[];
  const missedLogs = (missedData?.logs ?? []) as LogEntry[];

  const displayLogs = tab === "all" ? allLogs : missedLogs;
  const isLoading = tab === "all" ? histLoading : missedLoading;
  const grouped = groupByDate(displayLogs);

  const takenCount = allLogs.filter((l) => l.log.status === "taken").length;
  const missedCount = allLogs.filter((l) => l.log.status === "missed").length;
  const totalFinished = takenCount + missedCount;
  const adherence = totalFinished > 0 ? Math.round((takenCount / totalFinished) * 100) : 0;

  return (
    <div className="animate-fade-in-up space-y-8">
      <div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 800, margin: 0 }}>
          История приёмов
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 4 }}>
          Последние 50 записей
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Принято", value: takenCount, color: "#22c55e", icon: CheckCircle },
          { label: "Пропущено", value: missedCount, color: "#ef4444", icon: XCircle },
          { label: "Всего", value: totalFinished, color: "var(--text-primary)", icon: Clock },
          { label: "Соблюдение", value: `${adherence}%`, color: "var(--accent-teal)", icon: null },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="card">
            <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {(["all", "missed"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="btn"
            style={{
              background: tab === t ? "rgba(20,184,166,0.15)" : "transparent",
              color: tab === t ? "var(--accent-teal)" : "var(--text-secondary)",
              border: `1px solid ${tab === t ? "var(--accent-teal)" : "var(--border)"}`,
              fontSize: 13,
            }}
          >
            {t === "all" ? "Все записи" : (
              <><AlertTriangle size={13} /> Пропущенные ({missedLogs.length})</>
            )}
          </button>
        ))}
      </div>

      {/* Log list */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" style={{ height: 64 }} />)}
        </div>
      ) : displayLogs.length === 0 ? (
        <div className="card text-center py-12">
          {tab === "missed" ? (
            <>
              <CheckCircle size={40} style={{ color: "#22c55e", margin: "0 auto 12px" }} />
              <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
                Пропущенных доз нет. Отличный результат!
              </p>
            </>
          ) : (
            <>
              <Clock size={40} style={{ color: "var(--text-secondary)", margin: "0 auto 12px" }} />
              <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>История пуста</p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([date, entries]) => (
            <div key={date}>
              <div
                className="text-xs font-medium uppercase tracking-wider mb-3 pb-2"
                style={{ color: "var(--text-secondary)", borderBottom: "1px solid var(--border)", textTransform: "capitalize" }}
              >
                {date}
              </div>
              <div className="space-y-2">
                {entries.map(({ log, medication }) => (
                  <div key={log.id} className="card flex items-center justify-between gap-4 py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: medication.color }} />
                      <div>
                        <span style={{ fontWeight: 500, fontSize: 14 }}>{medication.name}</span>
                        <span style={{ color: "var(--text-secondary)", fontSize: 13, marginLeft: 8 }}>
                          {medication.dosage} {medication.unit}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                        {formatDateTime(log.scheduledAt)}
                      </span>
                      {log.status === "taken" ? (
                        <span className="badge badge-taken"><CheckCircle size={11} /> Принято</span>
                      ) : log.status === "missed" ? (
                        <span className="badge badge-missed"><XCircle size={11} /> Пропущено</span>
                      ) : (
                        <span className="badge badge-pending"><Clock size={11} /> Ожидает</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
