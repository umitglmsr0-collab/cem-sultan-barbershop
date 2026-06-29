"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Appointment } from "@/lib/types";
import { getAppointments, formatDate } from "@/lib/storage";
import { Scissors } from "lucide-react";

const GOLD      = "#c2b093";
const GOLD_DEEP = "#a8956d";

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-[10px] text-stone-400 uppercase tracking-wider flex-shrink-0 mt-0.5 font-medium">{label}</span>
      <span className={`text-sm font-medium text-right ${accent ? "" : "text-stone-700"}`}
        style={accent ? { color: GOLD_DEEP } : {}}>
        {value}
      </span>
    </div>
  );
}

function ThankYouContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const id = searchParams.get("id");
    if (id) {
      const found = getAppointments().find((a) => a.id === id) || null;
      setAppointment(found);
    }
  }, [searchParams]);

  if (!mounted) return null;

  return (
    <div className="relative min-h-screen bg-[#f4f1ea] overflow-hidden flex flex-col items-center justify-center px-4 py-16">
      {/* Ambient glows */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full opacity-[0.20]"
          style={{ background: "radial-gradient(ellipse at top left, #f0e8d0 0%, transparent 65%)", filter: "blur(60px)" }} />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full opacity-[0.15]"
          style={{ background: "radial-gradient(ellipse at bottom right, #ede4cc 0%, transparent 65%)", filter: "blur(80px)" }} />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Icon medallion */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-white border-2 flex items-center justify-center shadow-lg"
              style={{ borderColor: GOLD }}>
              <Scissors className="w-8 h-8" style={{ color: GOLD_DEEP }} strokeWidth={1.5} />
            </div>
            <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center shadow-sm"
              style={{ background: `linear-gradient(135deg, ${GOLD}, ${GOLD_DEEP})` }}>
              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Text */}
        <div className="text-center mb-8">
          <h1 className="font-serif text-4xl font-light text-stone-800 mb-3 tracking-tight">
            Randevunuz Alındı
          </h1>
          <p className="text-stone-400 text-sm leading-relaxed">
            Cem Sultan Bakırcı&apos;yı tercih ettiğiniz için teşekkürler.<br />
            Randevunuz en kısa sürede onaylanacaktır.
          </p>
        </div>

        {/* Summary card */}
        {appointment && (
          <div className="rounded-2xl border border-stone-200/80 bg-white/80 backdrop-blur-md shadow-sm overflow-hidden mb-6">
            {/* Card header */}
            <div className="px-5 py-3.5 border-b border-stone-100 flex items-center gap-2"
              style={{ background: `rgba(194,176,147,0.07)` }}>
              <span style={{ color: GOLD }}>✦</span>
              <span className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD_DEEP }}>
                Randevu Özeti
              </span>
            </div>

            <div className="px-5 py-5 flex flex-col gap-3.5">
              <Row label="Berber"  value={appointment.barberName} />
              <Row label="Hizmet"  value={appointment.serviceName} />
              <Row label="Tarih"   value={formatDate(appointment.date)} />
              <Row label="Saat"    value={appointment.time} />
              {appointment.servicePrice > 0 && (
                <Row label="Ücret" value={`${appointment.servicePrice.toLocaleString("tr-TR")} ₺`} accent />
              )}
              {appointment.customerNote && (
                <Row label="Not" value={appointment.customerNote} />
              )}
            </div>

            {/* Status footer */}
            <div className="border-t border-stone-100 px-5 py-3 bg-amber-50/50 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-amber-600 text-xs font-medium">Onay Bekliyor</span>
            </div>
          </div>
        )}

        {/* CTAs */}
        <div className="flex flex-col gap-3">
          <button
            onClick={() => router.push("/")}
            className="w-full h-12 rounded-xl font-semibold text-sm tracking-wide text-white transition-all duration-300 hover:shadow-[0_4px_20px_rgba(168,149,109,0.3)] hover:scale-[1.01] active:scale-[0.98]"
            style={{ background: `linear-gradient(135deg, ${GOLD}, ${GOLD_DEEP})` }}
          >
            Yeni Randevu Al
          </button>
          <button
            onClick={() => router.push("/admin")}
            className="w-full h-12 rounded-xl border border-stone-200 text-stone-500 font-medium text-sm hover:border-stone-300 hover:text-stone-700 transition-all duration-300 bg-white/70 backdrop-blur-sm"
          >
            Yönetim Paneli
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ThankYouPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f4f1ea]" />}>
      <ThankYouContent />
    </Suspense>
  );
}
