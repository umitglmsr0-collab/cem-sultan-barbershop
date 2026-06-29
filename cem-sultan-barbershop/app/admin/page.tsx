"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Appointment, AppointmentStatus } from "@/lib/types";
import { getAppointments, updateAppointmentStatus } from "@/lib/storage";
import EsnafModal from "@/components/EsnafModal";
import {
  Zap, CheckCircle2, XCircle, CheckCheck, ArrowLeft,
  LayoutDashboard, TrendingUp, Scissors, Clock,
} from "lucide-react";

type FilterTab = "all" | "pending" | "confirmed" | "completed" | "cancelled";

const GOLD      = "#c2b093";
const GOLD_DEEP = "#a8956d";

const TAB_LABELS: Record<FilterTab, string> = {
  all: "Tümü", pending: "Bekleyenler", confirmed: "Onaylananlar",
  completed: "Tamamlananlar", cancelled: "İptal",
};

const STATUS_STYLES: Record<AppointmentStatus, {
  label: string; bg: string; text: string; dot: string; border: string;
}> = {
  pending:   { label: "Bekliyor",   bg: "bg-amber-50",   text: "text-amber-600",   dot: "bg-amber-400",   border: "border-amber-200" },
  confirmed: { label: "Onaylandı",  bg: "bg-emerald-50", text: "text-emerald-600", dot: "bg-emerald-400", border: "border-emerald-200" },
  completed: { label: "Tamamlandı", bg: "bg-blue-50",    text: "text-blue-600",    dot: "bg-blue-400",    border: "border-blue-200" },
  cancelled: { label: "İptal",      bg: "bg-red-50",     text: "text-red-500",     dot: "bg-red-400",     border: "border-red-100" },
};

const MONTH_NAMES_TR = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];

/* ── Analytics helpers ── */

function computeTodayRevenue(appointments: Appointment[]): number {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
  return appointments
    .filter((a) => a.date === todayStr && a.status === "completed")
    .reduce((sum, a) => sum + (a.servicePrice ?? 0), 0);
}

function computeTopService(appointments: Appointment[]): string {
  if (appointments.length === 0) return "—";
  const freq: Record<string, number> = {};
  appointments.forEach((a) => {
    if (a.serviceId !== "walkin") {
      freq[a.serviceName] = (freq[a.serviceName] ?? 0) + 1;
    }
  });
  if (Object.keys(freq).length === 0) return "—";
  return Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];
}

function computePeakHour(appointments: Appointment[]): string {
  if (appointments.length === 0) return "—";
  const freq: Record<string, number> = {};
  appointments.forEach((a) => {
    if (a.time) {
      const h = parseInt(a.time.split(":")[0]);
      const slot = `${h.toString().padStart(2,"0")}:00 – ${(h+1).toString().padStart(2,"0")}:00`;
      freq[slot] = (freq[slot] ?? 0) + 1;
    }
  });
  if (Object.keys(freq).length === 0) return "—";
  return Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];
}

/* ── Analytics Badge Card ── */
interface AnalyticsBadgeProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  accentColor: string;
  delay?: number;
}

function AnalyticsBadge({ icon, label, value, sub, accentColor, delay = 0 }: AnalyticsBadgeProps) {
  return (
    <div
      className="animate-count-up rounded-2xl border-2 border-stone-200/80 bg-white shadow-xl shadow-stone-300/30 p-5 flex flex-col gap-3 relative overflow-hidden"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Accent glow */}
      <div
        className="absolute -top-6 -right-6 w-28 h-28 rounded-full opacity-[0.12]"
        style={{ background: `radial-gradient(ellipse, ${accentColor} 0%, transparent 70%)`, filter: "blur(16px)" }}
      />

      {/* Icon */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center border flex-shrink-0"
        style={{ background: `${accentColor}14`, borderColor: `${accentColor}35`, color: accentColor }}
      >
        {icon}
      </div>

      {/* Content */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-1">{label}</p>
        <p className="text-2xl font-extrabold text-stone-900 leading-tight tracking-tight">{value}</p>
        <p className="text-xs text-stone-400 mt-1 leading-snug">{sub}</p>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [mounted, setMounted] = useState(false);
  const [esnafOpen, setEsnafOpen] = useState(false);

  // ── Auth state ──
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pwInput, setPwInput] = useState("");
  const [pwError, setPwError] = useState(false);

  const load = () => {
    const all = getAppointments().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setAppointments(all);
  };

  useEffect(() => {
    setMounted(true);
    load();
    if (localStorage.getItem("admin_logged_in") === "true") setIsAuthenticated(true);
  }, []);

  const handleLogin = () => {
    if (pwInput === "cem5353") {
      localStorage.setItem("admin_logged_in", "true");
      setIsAuthenticated(true);
      setPwError(false);
    } else {
      setPwError(true);
    }
  };

  const handleStatus = (id: string, status: AppointmentStatus) => {
    updateAppointmentStatus(id, status);
    load();
  };

  const filtered = activeTab === "all" ? appointments : appointments.filter((a) => a.status === activeTab);
  const counts: Record<FilterTab, number> = {
    all: appointments.length,
    pending:   appointments.filter((a) => a.status === "pending").length,
    confirmed: appointments.filter((a) => a.status === "confirmed").length,
    completed: appointments.filter((a) => a.status === "completed").length,
    cancelled: appointments.filter((a) => a.status === "cancelled").length,
  };

  // Analytics
  const todayRevenue  = computeTodayRevenue(appointments);
  const topService    = computeTopService(appointments);
  const peakHour      = computePeakHour(appointments);

  if (!mounted) return null;

  if (!isAuthenticated) return (
    <div className="min-h-screen bg-[#f4f1ea] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="rounded-2xl border-2 border-stone-200/80 bg-white shadow-xl shadow-stone-300/30 p-8 flex flex-col items-center gap-6">
          {/* Logo */}
          <div className="w-14 h-14 rounded-xl flex items-center justify-center border border-stone-200 bg-[#f4f1ea] shadow-sm">
            <LayoutDashboard className="w-6 h-6" style={{ color: GOLD_DEEP }} />
          </div>
          <div className="text-center">
            <h1 className="text-lg font-bold text-stone-800 tracking-tight">Yönetici Girişi</h1>
            <p className="text-xs text-stone-400 mt-1">Cem Sultan Bakırcı · Atelier</p>
          </div>
          <div className="w-full flex flex-col gap-3">
            <input
              type="password"
              value={pwInput}
              onChange={(e) => { setPwInput(e.target.value); setPwError(false); }}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              placeholder="Şifre"
              className={`w-full h-12 rounded-xl border-2 px-4 text-sm bg-white text-stone-800 placeholder-stone-300 transition-all duration-200 focus:outline-none
                ${pwError ? "border-red-300 focus:border-red-400" : "border-stone-200 focus:border-amber-500"}`}
            />
            {pwError && (
              <p className="text-xs text-red-500 text-center font-medium">Hatalı şifre. Lütfen tekrar deneyin.</p>
            )}
            <button
              onClick={handleLogin}
              className="w-full h-12 rounded-xl bg-stone-900 text-[#f4f1ea] text-sm font-semibold tracking-widest uppercase shadow-lg hover:bg-stone-800 hover:shadow-xl transition-all duration-300 active:scale-[0.98]"
            >
              Giriş Yap
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <EsnafModal isOpen={esnafOpen} onClose={() => setEsnafOpen(false)} onSaved={load} />

      <div className="relative min-h-screen bg-[#f4f1ea] overflow-hidden flex flex-col">
        {/* Ambient glows */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute -top-32 -right-32 w-[550px] h-[550px] rounded-full opacity-[0.28]"
            style={{ background: "radial-gradient(ellipse at center, #e8d5a3 0%, transparent 65%)", filter: "blur(60px)" }} />
          <div className="absolute -bottom-24 -left-24 w-[400px] h-[400px] rounded-full opacity-[0.22]"
            style={{ background: "radial-gradient(ellipse at center, #dfc99a 0%, transparent 65%)", filter: "blur(70px)" }} />
        </div>

        {/* Header */}
        <header className="sticky top-0 z-50 bg-[#f4f1ea]/90 backdrop-blur-xl border-b border-stone-300/50 shadow-sm">
          <div className="max-w-5xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg border border-stone-200 bg-white/80 shadow-sm flex items-center justify-center">
                <LayoutDashboard className="w-4 h-4 text-stone-500" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-stone-800 tracking-wider uppercase leading-tight">Yönetici Paneli</h1>
                <p className="text-[9px] text-stone-400 tracking-widest uppercase">Cem Sultan Bakırcı by Michael</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setEsnafOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm text-white transition-all duration-300 hover:shadow-[0_4px_20px_rgba(168,149,109,0.35)] hover:scale-[1.02] active:scale-[0.98]"
                style={{ background: `linear-gradient(135deg, ${GOLD}, ${GOLD_DEEP})` }}
              >
                <Zap className="w-4 h-4" />
                <span className="hidden sm:inline">Araya Müşteri Sıkıştır</span>
                <span className="sm:hidden">Esnaf Modu</span>
              </button>

              <button
                onClick={() => router.push("/")}
                className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-800 border border-stone-200 hover:border-stone-300 rounded-lg px-3 py-1.5 transition-all duration-300 bg-white/60"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Randevu Sayfası</span>
              </button>
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-5xl mx-auto px-4 md:px-8 pt-8 pb-16 w-full">

          {/* ══ ANALYTICS DASHBOARD ══ */}
          <div className="mb-8">
            <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-4 flex items-center gap-2">
              <span style={{ color: GOLD }}>✦</span> Anlık Analitik
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <AnalyticsBadge
                icon={<TrendingUp className="w-5 h-5" strokeWidth={2} />}
                label="Bugünkü Hasılat"
                value={todayRevenue > 0 ? `${todayRevenue.toLocaleString("tr-TR")} ₺` : "—"}
                sub={todayRevenue > 0 ? "Bugün tamamlanan randevular" : "Henüz tamamlanan randevu yok"}
                accentColor="#22c55e"
                delay={0}
              />
              <AnalyticsBadge
                icon={<Scissors className="w-5 h-5" strokeWidth={2} />}
                label="En Popüler Hizmet"
                value={topService === "—" ? "—" : topService.split(" ").slice(0, 2).join(" ")}
                sub={topService !== "—" ? "En çok tercih edilen kategori" : "Henüz kayıtlı randevu yok"}
                accentColor={GOLD_DEEP}
                delay={100}
              />
              <AnalyticsBadge
                icon={<Clock className="w-5 h-5" strokeWidth={2} />}
                label="En Yoğun Saat"
                value={peakHour}
                sub={peakHour !== "—" ? "Operasyonel yoğunluk zirvesi" : "Henüz saat verisi yok"}
                accentColor="#6366f1"
                delay={200}
              />
            </div>
          </div>

          {/* Status filter stat cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {(["pending", "confirmed", "completed", "cancelled"] as FilterTab[]).map((key) => {
              const s = STATUS_STYLES[key as AppointmentStatus];
              return (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`rounded-xl border-2 bg-white shadow-md p-4 text-left transition-all duration-300 hover:shadow-lg
                    ${activeTab === key ? "border-[#c2b093]/60 shadow-lg shadow-amber-500/8" : "border-stone-200/80 hover:border-stone-300"}`}
                >
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                    <span className={`text-xs font-semibold ${s.text}`}>{TAB_LABELS[key]}</span>
                  </div>
                  <p className="text-2xl font-bold text-stone-800">{counts[key]}</p>
                </button>
              );
            })}
          </div>

          {/* Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
            {(Object.keys(TAB_LABELS) as FilterTab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-shrink-0 px-4 py-2 rounded-lg text-xs font-semibold border transition-all duration-300 whitespace-nowrap
                  ${activeTab === tab
                    ? "border-[#c2b093]/60 bg-[#c2b093]/10 text-stone-800"
                    : "border-stone-200 text-stone-400 hover:border-stone-300 hover:text-stone-600 bg-white/60"}`}
              >
                {TAB_LABELS[tab]}
                <span className={`ml-1.5 text-[10px] ${activeTab === tab ? "text-stone-500" : "text-stone-300"}`}>
                  {counts[tab]}
                </span>
              </button>
            ))}
          </div>

          {/* Appointment list */}
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 rounded-2xl border-2 border-stone-200/80 bg-white shadow-xl shadow-stone-300/20">
              <span className="text-4xl mb-4">📋</span>
              <p className="text-stone-400 text-sm font-medium">Bu kategoride randevu yok</p>
              <button
                onClick={() => setEsnafOpen(true)}
                className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all duration-200"
                style={{ background: `linear-gradient(135deg, ${GOLD}, ${GOLD_DEEP})` }}
              >
                <Zap className="w-3.5 h-3.5" /> Randevu Ekle
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filtered.map((apt) => {
                const s = STATUS_STYLES[apt.status];
                const isWalkin = apt.serviceId === "walkin";
                return (
                  <div
                    key={apt.id}
                    className={`rounded-2xl border-2 bg-white shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-stone-300/30
                      ${isWalkin ? "border-[#c2b093]/50" : "border-stone-200/80"}`}
                  >
                    {isWalkin && (
                      <div className="h-[2px] w-full" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />
                    )}

                    <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                      {/* Date badge */}
                      <div
                        className="flex-shrink-0 w-20 h-20 rounded-xl flex flex-col items-center justify-center border"
                        style={{ background: `rgba(194,176,147,0.07)`, borderColor: `rgba(194,176,147,0.3)` }}
                      >
                        <span className="text-lg font-bold leading-tight" style={{ color: GOLD_DEEP }}>{apt.date.slice(8)}</span>
                        <span className="text-[10px] text-stone-400">{MONTH_NAMES_TR[parseInt(apt.date.slice(5, 7)) - 1]}</span>
                        <span className="text-xs text-stone-700 font-semibold mt-1">{apt.time}</span>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <h3 className="font-bold text-stone-800 text-base">{apt.customerName}</h3>
                          {isWalkin && (
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border"
                              style={{ background: `rgba(194,176,147,0.1)`, color: GOLD_DEEP, borderColor: `rgba(194,176,147,0.3)` }}>
                              ⚡ Esnaf Modu
                            </span>
                          )}
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${s.bg} ${s.text} ${s.border} border flex items-center gap-1`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                            {s.label}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-400">
                          <span>✦ {apt.barberName}</span>
                          <span>✂ {apt.serviceName}</span>
                          {apt.servicePrice > 0 && <span>₺ {apt.servicePrice.toLocaleString("tr-TR")}</span>}
                          <span>📞 {apt.customerPhone}</span>
                        </div>
                        {apt.customerNote && (
                          <p className="text-xs text-stone-400 mt-1.5 italic">&quot;{apt.customerNote}&quot;</p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex sm:flex-col gap-2 flex-shrink-0">
                        {apt.status === "pending" && (
                          <button onClick={() => handleStatus(apt.id, "confirmed")}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600 text-xs font-semibold hover:bg-emerald-100 transition-all duration-200 whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Onayla
                          </button>
                        )}
                        {apt.status === "confirmed" && (
                          <button onClick={() => handleStatus(apt.id, "completed")}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 text-xs font-semibold hover:bg-blue-100 transition-all duration-200 whitespace-nowrap">
                            <CheckCheck className="w-3.5 h-3.5" /> Tamamlandı
                          </button>
                        )}
                        {(apt.status === "pending" || apt.status === "confirmed") && (
                          <button onClick={() => handleStatus(apt.id, "cancelled")}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 border border-red-100 text-red-500 text-xs font-semibold hover:bg-red-100 transition-all duration-200 whitespace-nowrap">
                            <XCircle className="w-3.5 h-3.5" /> İptal
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </>
  );
}
