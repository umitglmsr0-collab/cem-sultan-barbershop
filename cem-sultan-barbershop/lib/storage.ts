import { Appointment, AppointmentStatus } from "./types";

const STORAGE_KEY = "cem_sultan_appointments";

export function getAppointments(): Appointment[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Appointment[]) : [];
  } catch {
    return [];
  }
}

export function saveAppointment(appointment: Appointment): void {
  if (typeof window === "undefined") return;
  const existing = getAppointments();
  existing.push(appointment);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
}

export function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): void {
  if (typeof window === "undefined") return;
  const appointments = getAppointments();
  const updated = appointments.map((a) =>
    a.id === id ? { ...a, status } : a
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function deleteAppointment(id: string): void {
  if (typeof window === "undefined") return;
  const appointments = getAppointments();
  const filtered = appointments.filter((a) => a.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export function generateId(): string {
  return `apt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  });
}
