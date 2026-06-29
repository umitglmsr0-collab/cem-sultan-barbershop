"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Barber, Service, BookingState } from "@/lib/types";
import { saveAppointment, generateId } from "@/lib/storage";
import StepIndicator from "@/components/StepIndicator";
import BarberSelection from "@/components/BarberSelection";
import ServiceSelection from "@/components/ServiceSelection";
import DateTimeSelection from "@/components/DateTimeSelection";
import CustomerForm from "@/components/CustomerForm";
import EsnafModal from "@/components/EsnafModal";
import { Zap, Scissors, Sparkles, ArrowRight } from "lucide-react";

const GOLD      = "#c2b093";
const GOLD_DEEP = "#a8956d";

const INITIAL_STATE: BookingState = {
  step: 1,
  selectedBarber: null,
  selectedService: null,
  selectedDate: null,
  selectedTime: null,
  customerName: "",
  customerPhone: "",
  customerNote: "",
};

const STEP_LABELS = ["Berber Seçin", "Hizmet Seçin", "Tarih & Saat", "Bilgileriniz"];
const STEP_DESCS = [
  "Ustanızı seçerek kişisel deneyiminizi şekillendirin.",
  "Size özel premium bakım hizmetlerimizden birini seçin.",
  "Müsait gün ve saatinizi belirleyin.",
  "İletişim bilgilerinizi girerek randevunuzu tamamlayın.",
];

/* ── Welcome Screen ── */
function WelcomeScreen({ onStart }: { onStart: () => void }) {
  const [exiting, setExiting] = useState(false);

  const handleStart = () => {
    setExiting(true);
    setTimeout(onStart, 650);
  };

  return (
    <div
      className={`fixed inset-0 z-[200] bg-[#f4f1ea] flex flex-col items-center justify-center px-6
        ${exiting ? "animate-welcome-exit" : ""}`}
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-[600px] h-[600px] -translate-x-1/3 -translate-y-1/3 rounded-full"
          style={{ background: "radial-gradient(ellipse, #e8d5a3 0%, transparent 65%)", filter: "blur(60px)", opacity: 0.45 }} />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] translate-x-1/3 translate-y-1/3 rounded-full"
          style={{ background: "radial-gradient(ellipse, #dfc99a 0%, transparent 65%)", filter: "blur(70px)", opacity: 0.3 }} />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
        {/* Logo medallion */}
        <div
          className="animate-logo-reveal mb-8"
          style={{ animationDelay: "0.1s" }}
        >
          <div
            className="w-28 h-28 rounded-full flex items-center justify-center mx-auto relative"
            style={{
              background: "linear-gradient(145deg, #f0e8d4, #e8dcc4)",
              boxShadow: `0 0 0 1px rgba(194,176,147,0.5), 0 8px 40px rgba(168,149,109,0.2)`,
            }}
          >
            {/* Inner ring */}
            <div className="absolute inset-3 rounded-full border"
              style={{ borderColor: "rgba(194,176,147,0.35)" }} />
            {/* Icon pair */}
            <div className="flex items-center gap-1" style={{ color: GOLD_DEEP }}>
              <Scissors className="w-8 h-8" strokeWidth={1.2} />
            </div>
          </div>
          {/* Gold speck dots */}
          <div className="flex justify-center gap-2 mt-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="w-1 h-1 rounded-full" style={{ backgroundColor: GOLD, opacity: 0.4 + i * 0.2 }} />
            ))}
          </div>
        </div>

        {/* Brand name */}
        <div className="animate-text-reveal mb-2" style={{ animationDelay: "0.35s" }}>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 mb-2">Atelier</p>
          <h1 className="font-serif text-5xl font-light text-stone-800 leading-tight tracking-tight">
            Cem Sultan<br />
            <span className="italic" style={{ color: GOLD_DEEP }}>Bakırcı</span>
          </h1>
          <p className="text-xs text-stone-400 mt-1 tracking-widest">by Michael · İstanbul</p>
        </div>

        {/* Divider */}
        <div className="animate-text-reveal my-7 flex items-center gap-3 w-full max-w-[220px]"
          style={{ animationDelay: "0.5s" }}>
          <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, transparent, ${GOLD})` }} />
          <Sparkles className="w-3.5 h-3.5 flex-shrink-0" style={{ color: GOLD }} />
          <div className="flex-1 h-px" style={{ background: `linear-gradient(to left, transparent, ${GOLD})` }} />
        </div>

        {/* Tagline */}
        <p className="animate-text-reveal text-stone-500 text-sm leading-relaxed mb-10 max-w-xs"
          style={{ animationDelay: "0.6s" }}>
          Size özel zamanı planlamak için<br />
          <span className="font-medium text-stone-700">lütfen başlayın</span>
        </p>

        {/* CTA Button */}
        <div className="animate-text-reveal w-full" style={{ animationDelay: "0.75s" }}>
          <button
            onClick={handleStart}
            className="animate-btn-glow w-full h-14 rounded-2xl font-semibold text-sm tracking-widest uppercase flex items-center justify-center gap-3 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            style={{
              background: "linear-gradient(135deg, #1c1917, #292524)",
              color: "#f4f1ea",
            }}
          >
            <span>VIP Rezervasyon Başlat</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-[10px] text-stone-400 text-center mt-3 tracking-wider">
            Ücretsiz · Anlık Onay · Lüks Deneyim
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Animated Step Wrapper ── */
function StepWrapper({ children, stepKey }: { children: React.ReactNode; stepKey: number }) {
  return (
    <div key={stepKey} className="animate-step-enter">
      {children}
    </div>
  );
}

/* ── Animated Summary Row ── */
function SummaryRow({ label, value, accent, delay }: {
  label: string; value: string; accent?: boolean; delay?: number;
}) {
  return (
    <div
      className="animate-seal-in flex justify-between items-start gap-2"
      style={{ animationDelay: delay ? `${delay}ms` : "0ms" }}
    >
      <span className="text-[10px] text-stone-400 uppercase tracking-wider flex-shrink-0">{label}</span>
      <span className={`text-sm font-semibold text-right ${accent ? "" : "text-stone-700"}`}
        style={accent ? { color: GOLD_DEEP } : {}}>
        {value}
      </span>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [showWelcome, setShowWelcome] = useState(true);
  const [mainVisible, setMainVisible] = useState(false);
  const [state, setState] = useState<BookingState>(INITIAL_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [esnafOpen, setEsnafOpen] = useState(false);
  const [stepKey, setStepKey] = useState(0);

  const update = useCallback((patch: Partial<BookingState>) =>
    setState((prev) => ({ ...prev, ...patch })), []);

  const canAdvance = (): boolean => {
    switch (state.step) {
      case 1: return !!state.selectedBarber;
      case 2: return !!state.selectedService;
      case 3: return !!state.selectedDate && !!state.selectedTime;
      case 4: return state.customerName.trim().length > 1 && state.customerPhone.trim().length >= 10;
      default: return false;
    }
  };

  const goToStep = (newStep: number) => {
    setStepKey((k) => k + 1);
    update({ step: newStep });
  };

  const handleNext = () => {
    if (state.step < 4) goToStep(state.step + 1);
    else handleSubmit();
  };

  const handleBack = () => {
    if (state.step > 1) goToStep(state.step - 1);
  };

  const handleSubmit = async () => {
    if (!state.selectedBarber || !state.selectedService || !state.selectedDate || !state.selectedTime) return;
    setIsSubmitting(true);
    const appointment = {
      id: generateId(),
      barberId: state.selectedBarber.id,
      barberName: state.selectedBarber.name,
      serviceId: state.selectedService.id,
      serviceName: state.selectedService.name,
      servicePrice: state.selectedService.price,
      serviceDuration: state.selectedService.duration,
      date: state.selectedDate,
      time: state.selectedTime,
      customerName: state.customerName.trim(),
      customerPhone: state.customerPhone.trim(),
      customerNote: state.customerNote.trim(),
      status: "pending" as const,
      createdAt: new Date().toISOString(),
    };
    saveAppointment(appointment);
    await new Promise((r) => setTimeout(r, 600));
    router.push(`/thank-you?id=${appointment.id}`);
  };

  const handleWelcomeStart = () => {
    setShowWelcome(false);
    setMainVisible(true);
  };

  return (
    <>
      {/* Welcome Splash */}
      {showWelcome && <WelcomeScreen onStart={handleWelcomeStart} />}

      <EsnafModal
        isOpen={esnafOpen}
        onClose={() => setEsnafOpen(false)}
        onSaved={() => { if (state.step === 3) update({ selectedTime: null }); }}
        preselectedBarberId={state.selectedBarber?.id}
      />

      {/* Main content */}
      <div className={`relative min-h-screen bg-[#f4f1ea] overflow-hidden flex flex-col
        ${mainVisible ? "animate-main-enter" : "opacity-0 pointer-events-none"}`}>

        {/* Atmospheric glows */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute -top-40 -left-32 w-[750px] h-[750px] rounded-full opacity-[0.35] animate-ambient"
            style={{ background: "radial-gradient(ellipse at center, #e8d5a3 0%, #eddcb8 35%, transparent 65%)", filter: "blur(50px)" }} />
          <div className="absolute -bottom-48 -right-32 w-[650px] h-[650px] rounded-full opacity-[0.28] animate-ambient"
            style={{ background: "radial-gradient(ellipse at center, #dfc99a 0%, #e8d5aa 40%, transparent 65%)", filter: "blur(60px)", animationDelay: "3.5s" }} />
          <div className="absolute -top-20 -right-24 w-[400px] h-[400px] rounded-full opacity-[0.18]"
            style={{ background: "radial-gradient(ellipse at center, #e8d5a3 0%, transparent 70%)", filter: "blur(70px)" }} />
        </div>

        {/* Header */}
        <header className="sticky top-0 z-50 bg-[#f4f1ea]/90 backdrop-blur-xl border-b border-stone-300/50 shadow-sm">
          <div className="w-full max-w-7xl mx-auto px-4 md:px-10 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center border border-stone-200 bg-white/80 shadow-sm">
                <Scissors className="w-4 h-4" style={{ color: GOLD_DEEP }} strokeWidth={1.5} />
              </div>
              <div>
                <h1 className="text-sm font-bold text-stone-800 tracking-wider uppercase leading-tight">Cem Sultan Bakırcı</h1>
                <p className="text-[9px] text-stone-400 tracking-widest uppercase">by Michael · Atelier</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setEsnafOpen(true)}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all duration-300"
                style={{ color: GOLD_DEEP, borderColor: `rgba(194,176,147,0.5)`, background: `rgba(194,176,147,0.08)` }}
              >
                <Zap className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Esnaf Modu</span>
              </button>
              <a href="/admin" className="text-xs text-stone-500 hover:text-stone-800 transition-colors duration-300 border border-stone-200 hover:border-stone-300 rounded-lg px-3 py-1.5 bg-white/60">
                Yönetim
              </a>
            </div>
          </div>
        </header>

        {/* Split desktop layout */}
        <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 md:px-10 py-8 pb-32 md:pb-10">
          <div className="md:grid md:grid-cols-12 md:gap-10 md:items-start">

            {/* LEFT panel — desktop */}
            <aside className="hidden md:flex md:col-span-4 flex-col gap-8 sticky top-28">
              <div>
                <p className="text-[10px] font-bold text-stone-300 uppercase tracking-[0.2em] mb-2">Randevu Sistemi</p>
                <h2 className="font-serif text-4xl font-light text-stone-800 leading-tight tracking-tight">
                  Cem Sultan<br />
                  <span className="italic" style={{ color: GOLD_DEEP }}>Bakırcı</span>
                </h2>
                <p className="text-stone-400 text-sm mt-2 font-light">by Michael · İstanbul</p>
              </div>

              <div className="w-12 h-px" style={{ background: `linear-gradient(to right, ${GOLD}, transparent)` }} />

              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: GOLD }}>
                  Adım {state.step} / 4
                </p>
                <h3 className="text-xl font-semibold text-stone-800 mb-1.5 leading-snug">{STEP_LABELS[state.step - 1]}</h3>
                <p className="text-stone-400 text-sm leading-relaxed">{STEP_DESCS[state.step - 1]}</p>
              </div>

              {/* Animated summary */}
              {(state.selectedBarber || state.selectedService || (state.selectedDate && state.selectedTime)) && (
                <div className="rounded-2xl border-2 border-stone-200/80 bg-white shadow-xl shadow-stone-300/30 p-5">
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <span style={{ color: GOLD }}>✦</span> Seçimleriniz
                  </p>
                  <div className="flex flex-col gap-3">
                    {state.selectedBarber && (
                      <SummaryRow label="Berber" value={state.selectedBarber.name} delay={0} />
                    )}
                    {state.selectedService && (
                      <SummaryRow label="Hizmet" value={state.selectedService.name} delay={60} />
                    )}
                    {state.selectedService && (
                      <SummaryRow label="Ücret" value={`${state.selectedService.price.toLocaleString("tr-TR")} ₺`} accent delay={120} />
                    )}
                    {state.selectedDate && state.selectedTime && (
                      <SummaryRow label="Zaman" value={`${state.selectedDate.slice(8)}/${state.selectedDate.slice(5, 7)} · ${state.selectedTime}`} delay={180} />
                    )}
                  </div>
                </div>
              )}

              <div className="text-xs text-stone-300 leading-relaxed">
                <p className="font-medium text-stone-400 mb-1">Çalışma Saatleri</p>
                <p>Pzt – Cmt &nbsp;09:30 – 20:00</p>
                <p>Pazar &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Kapalı</p>
              </div>
            </aside>

            {/* RIGHT panel */}
            <section className="md:col-span-8">
              {/* Mobile hero */}
              <div className="md:hidden mb-6 text-center">
                <p className="text-stone-400 text-sm">
                  Adım {state.step} / 4 —{" "}
                  <span className="text-stone-700 font-medium">{STEP_LABELS[state.step - 1]}</span>
                </p>
              </div>

              <StepIndicator currentStep={state.step} />

              {/* Animated step card */}
              <div className="rounded-2xl border-2 border-stone-200/80 bg-white shadow-xl shadow-stone-300/40 hover:border-amber-600/30 hover:shadow-2xl hover:shadow-stone-300/50 transition-all duration-300 p-5 sm:p-7 overflow-hidden">
                <StepWrapper stepKey={stepKey}>
                  {state.step === 1 && (
                    <BarberSelection
                      activeBarber={state.selectedBarber}
                      onSelect={(barber: Barber) => update({ selectedBarber: barber })}
                    />
                  )}
                  {state.step === 2 && (
                    <ServiceSelection
                      activeService={state.selectedService}
                      onSelect={(service: Service) => update({ selectedService: service })}
                    />
                  )}
                  {state.step === 3 && (
                    <DateTimeSelection
                      selectedDate={state.selectedDate}
                      selectedTime={state.selectedTime}
                      activeBarber={state.selectedBarber}
                      onDateSelect={(date: string) => update({ selectedDate: date })}
                      onTimeSelect={(time: string) => update({ selectedTime: time })}
                    />
                  )}
                  {state.step === 4 && (
                    <CustomerForm
                      customerName={state.customerName}
                      customerPhone={state.customerPhone}
                      customerNote={state.customerNote}
                      onChange={(field, value) => update({ [field]: value })}
                    />
                  )}
                </StepWrapper>
              </div>

              {/* Mobile summary strip */}
              {state.step > 1 && (
                <div className="md:hidden mt-3 rounded-xl border border-stone-200/60 bg-white/60 backdrop-blur-sm px-4 py-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-400">
                  {state.selectedBarber && <span className="flex items-center gap-1.5"><span style={{ color: GOLD }}>✦</span>{state.selectedBarber.name}</span>}
                  {state.selectedService && <span className="flex items-center gap-1.5"><span style={{ color: GOLD }}>✦</span>{state.selectedService.name} · {state.selectedService.price}₺</span>}
                  {state.selectedDate && state.selectedTime && <span className="flex items-center gap-1.5"><span style={{ color: GOLD }}>✦</span>{state.selectedDate} {state.selectedTime}</span>}
                </div>
              )}

              {/* Desktop nav */}
              <div className="hidden md:flex items-center gap-3 mt-5">
                {state.step > 1 && (
                  <button
                    onClick={handleBack}
                    className="flex items-center justify-center w-11 h-11 rounded-xl border-2 border-stone-300 text-stone-500 hover:border-stone-400 hover:text-stone-700 transition-all duration-300 bg-white shadow-sm flex-shrink-0"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                )}
                <button
                  onClick={handleNext}
                  disabled={!canAdvance() || isSubmitting}
                  className={`flex-1 h-12 rounded-xl font-semibold text-sm tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 shadow-lg
                    ${canAdvance() && !isSubmitting
                      ? "bg-stone-900 text-[#f4f1ea] hover:bg-stone-800 hover:shadow-xl hover:shadow-stone-900/20 hover:scale-[1.01] active:scale-[0.99]"
                      : "bg-stone-200 text-stone-400 cursor-not-allowed shadow-none"}`}
                >
                  {isSubmitting ? (
                    <><span className="w-4 h-4 border-2 border-stone-400 border-t-stone-200 rounded-full animate-spin" />Kaydediliyor...</>
                  ) : state.step === 4 ? "Randevuyu Onayla ✦" : "Devam Et →"}
                </button>
              </div>
            </section>
          </div>
        </main>

        {/* Mobile sticky bottom */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#f4f1ea]/95 backdrop-blur-md border-t border-stone-300/60 shadow-[0_-4px_24px_rgba(0,0,0,0.06)] p-4 safe-area-bottom">
          <div className="flex items-center gap-3">
            {state.step > 1 && (
              <button
                onClick={handleBack}
                className="flex items-center justify-center w-12 h-12 rounded-xl border-2 border-stone-300 text-stone-500 hover:border-stone-400 transition-all duration-300 flex-shrink-0 bg-white shadow-sm"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={!canAdvance() || isSubmitting}
              className={`flex-1 py-3.5 rounded-xl font-semibold text-base tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 shadow-lg
                ${canAdvance() && !isSubmitting
                  ? "bg-stone-900 text-[#f4f1ea] hover:bg-stone-800 hover:shadow-xl active:scale-[0.98]"
                  : "bg-stone-200 text-stone-400 cursor-not-allowed shadow-none"}`}
            >
              {isSubmitting ? (
                <><span className="w-4 h-4 border-2 border-stone-400 border-t-stone-200 rounded-full animate-spin" />Kaydediliyor...</>
              ) : state.step === 4 ? "Randevuyu Onayla ✦" : "Devam Et →"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
