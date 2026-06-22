import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useState } from "react";
import { Plus, Pill, Trash2, Clock, X, Check } from "lucide-react";

const COLORS = [
  "#14b8a6", "#8b5cf6", "#3b82f6", "#f59e0b",
  "#ef4444", "#22c55e", "#ec4899", "#f97316",
];

const DAYS_RU: Record<string, string> = {
  mon: "Пн", tue: "Вт", wed: "Ср", thu: "Чт",
  fri: "Пт", sat: "Сб", sun: "Вс",
};
const DAYS_ORDER = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

type Medication = {
  id: string; name: string; dosage: string; unit: string;
  color: string; notes?: string | null; stockCount?: number | null;
};

type Schedule = {
  id: string; medicationId: string; time: string; days: string; isActive: boolean | number;
};

function AddMedModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [unit, setUnit] = useState("mg");
  const [color, setColor] = useState(COLORS[0]);
  const [notes, setNotes] = useState("");
  const [stock, setStock] = useState("");

  // Schedule fields
  const [time, setTime] = useState("08:00");
  const [selectedDays, setSelectedDays] = useState<string[]>(["mon","tue","wed","thu","fri","sat","sun"]);

  const addMed = useMutation({
    mutationFn: async () => {
      const res = await api.medications.$post({
        json: { name, dosage, unit, color, notes: notes || null, stockCount: stock ? parseInt(stock) : null },
      });
      return res.json();
    },
    onSuccess: async (data: any) => {
      if (selectedDays.length > 0) {
        await api.schedules.$post({
          json: { medicationId: data.medication.id, time, days: selectedDays },
        });
      }
      queryClient.invalidateQueries({ queryKey: ["medications"] });
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      onClose();
    },
  });

  const toggleDay = (d: string) => {
    setSelectedDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel" style={{ maxHeight: "90vh", overflowY: "auto" }}>
        <div className="flex items-center justify-between mb-6">
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, margin: 0 }}>
            Новое лекарство
          </h2>
          <button className="btn btn-ghost p-2" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="space-y-4">
          <div>
            <label style={{ fontSize: 13, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>Название *</label>
            <input className="input" placeholder="Аспирин" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label style={{ fontSize: 13, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>Дозировка *</label>
              <input className="input" placeholder="500" value={dosage} onChange={(e) => setDosage(e.target.value)} />
            </div>
            <div style={{ width: 100 }}>
              <label style={{ fontSize: 13, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>Единица</label>
              <select className="input" value={unit} onChange={(e) => setUnit(e.target.value)}>
                {["mg", "g", "мл", "кап", "таб", "ед"].map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label style={{ fontSize: 13, color: "var(--text-secondary)", display: "block", marginBottom: 8 }}>Цвет</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  style={{
                    width: 28, height: 28, borderRadius: "50%", background: c, border: "none", cursor: "pointer",
                    outline: color === c ? `3px solid ${c}` : "none",
                    outlineOffset: 2,
                  }}
                />
              ))}
            </div>
          </div>

          <div>
            <label style={{ fontSize: 13, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>Запас (таблеток)</label>
            <input className="input" placeholder="30" type="number" value={stock} onChange={(e) => setStock(e.target.value)} />
          </div>

          <div>
            <label style={{ fontSize: 13, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>Заметки</label>
            <input className="input" placeholder="После еды..." value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          {/* Schedule */}
          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16 }}>
            <label style={{ fontSize: 13, color: "var(--text-secondary)", display: "block", marginBottom: 8 }}>
              <Clock size={12} style={{ display: "inline", marginRight: 4 }} />
              Расписание приёма
            </label>
            <div className="flex gap-3 mb-4 items-center">
              <input className="input" style={{ width: 130 }} type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
            <div className="flex gap-2 flex-wrap">
              {DAYS_ORDER.map((d) => (
                <button
                  key={d}
                  onClick={() => toggleDay(d)}
                  style={{
                    padding: "5px 10px", borderRadius: 8, fontSize: 12, fontWeight: 500,
                    background: selectedDays.includes(d) ? "rgba(20,184,166,0.2)" : "var(--bg-surface)",
                    color: selectedDays.includes(d) ? "var(--accent-teal)" : "var(--text-secondary)",
                    border: `1px solid ${selectedDays.includes(d) ? "var(--accent-teal)" : "var(--border)"}`,
                    cursor: "pointer",
                  }}
                >
                  {DAYS_RU[d]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button className="btn btn-ghost flex-1 justify-center" onClick={onClose}>Отмена</button>
          <button
            className="btn btn-primary flex-1 justify-center"
            disabled={!name || !dosage || addMed.isPending}
            onClick={() => addMed.mutate()}
          >
            {addMed.isPending ? (
              <span className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "#0a0a0f", borderTopColor: "transparent" }} />
            ) : (
              <><Check size={16} /> Добавить</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MedicationsPage() {
  const queryClient = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);

  const { data: medsData, isLoading: medsLoading } = useQuery({
    queryKey: ["medications"],
    queryFn: async () => (await api.medications.$get()).json(),
  });

  const { data: schedsData } = useQuery({
    queryKey: ["schedules"],
    queryFn: async () => (await api.schedules.$get()).json(),
  });

  const deleteMed = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.medications[":id"].$delete({ param: { id } });
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["medications"] }),
  });

  const deleteSchedule = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.schedules[":id"].$delete({ param: { id } });
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["schedules"] }),
  });

  const medications = (medsData?.medications ?? []) as Medication[];
  const schedules = (schedsData?.schedules ?? []) as Schedule[];

  const getSchedulesForMed = (medId: string) =>
    schedules.filter((s) => s.medicationId === medId);

  return (
    <div className="animate-fade-in-up space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 800, margin: 0 }}>
            Лекарства
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 4 }}>
            {medications.length} препарат{medications.length === 1 ? "" : medications.length < 5 ? "а" : "ов"}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={16} /> Добавить
        </button>
      </div>

      {medsLoading ? (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 140 }} />)}
        </div>
      ) : medications.length === 0 ? (
        <div className="card text-center py-16">
          <Pill size={48} style={{ color: "var(--text-secondary)", margin: "0 auto 16px" }} />
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
            Нет лекарств
          </h3>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 20 }}>
            Добавьте первое лекарство и настройте расписание
          </p>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> Добавить лекарство
          </button>
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          {medications.map((med, i) => {
            const medSchedules = getSchedulesForMed(med.id);
            return (
              <div
                key={med.id}
                className="card"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${med.color}20`, border: `1px solid ${med.color}40` }}
                    >
                      <Pill size={18} style={{ color: med.color }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 16 }}>{med.name}</div>
                      <div style={{ color: "var(--text-secondary)", fontSize: 13 }}>
                        {med.dosage} {med.unit}
                        {med.stockCount != null && (
                          <span style={{ marginLeft: 8, color: med.stockCount < 5 ? "#ef4444" : "var(--text-secondary)" }}>
                            · запас: {med.stockCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    className="btn btn-ghost p-2"
                    style={{ color: "var(--danger)" }}
                    onClick={() => deleteMed.mutate(med.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                {med.notes && (
                  <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 12 }}>{med.notes}</p>
                )}

                {/* Schedules */}
                {medSchedules.length > 0 ? (
                  <div className="space-y-2">
                    {medSchedules.map((s) => {
                      const days = JSON.parse(s.days) as string[];
                      return (
                        <div
                          key={s.id}
                          className="flex items-center justify-between p-2 rounded-lg"
                          style={{ background: "var(--bg-surface)" }}
                        >
                          <div className="flex items-center gap-2">
                            <Clock size={13} style={{ color: "var(--accent-teal)" }} />
                            <span style={{ fontSize: 13, color: "var(--text-primary)", fontWeight: 500 }}>{s.time}</span>
                            <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                              {days.map((d) => DAYS_RU[d]).join(", ")}
                            </span>
                          </div>
                          <button
                            className="btn btn-ghost p-1"
                            style={{ color: "var(--text-secondary)", fontSize: 12 }}
                            onClick={() => deleteSchedule.mutate(s.id)}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>Расписание не задано</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showAdd && <AddMedModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}
