"use client";

import { useState } from "react";
import { Barber } from "@/lib/types";
import { BARBERS } from "@/lib/constants";
import { CheckCircle2, Scissors, Sparkles } from "lucide-react";

interface BarberSelectionProps {
  activeBarber: Barber | null;
  onSelect: (barber: Barber) => void;
}

/* ── Ada Hanım — editorial silhouette (warm sepia) ── */
function AdaSilhouette() {
  return (
    <svg viewBox="0 0 200 280" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="280" fill="#e8e0d4" />
      <radialGradient id="vgn-ada" cx="50%" cy="50%" r="70%">
        <stop offset="0%" stopColor="transparent" />
        <stop offset="100%" stopColor="#00000012" />
      </radialGradient>
      <rect width="200" height="280" fill="url(#vgn-ada)" />
      <ellipse cx="100" cy="-10" rx="110" ry="70" fill="white" opacity="0.18" />
      {/* Collar/blouse */}
      <path d="M35 280 L35 215 Q55 202 100 198 Q145 202 165 215 L165 280Z" fill="#cec5b0" />
      <path d="M100 198 L88 220 L100 228 L112 220Z" fill="#bab08c" />
      {/* Neck */}
      <rect x="84" y="158" width="32" height="45" rx="10" fill="#cec5b0" />
      {/* Head */}
      <ellipse cx="100" cy="122" rx="44" ry="50" fill="#cec5b0" />
      {/* Long elegant hair */}
      <path d="M56 110 Q54 70 100 60 Q146 68 144 110 Q138 72 100 64 Q62 72 56 110Z" fill="#b8a882" />
      <path d="M56 110 Q48 130 50 155 Q50 180 56 200 Q60 215 58 230" stroke="#b8a882" strokeWidth="11" strokeLinecap="round" />
      <path d="M144 110 Q152 130 150 155 Q150 178 144 198 Q140 213 142 228" stroke="#b8a882" strokeWidth="11" strokeLinecap="round" />
      {/* Hair waves texture */}
      <path d="M52 130 Q62 124 72 130" stroke="#c8b894" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <path d="M52 148 Q62 142 72 148" stroke="#c8b894" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
      <path d="M148 130 Q138 124 128 130" stroke="#c8b894" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <path d="M148 148 Q138 142 128 148" stroke="#c8b894" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
      {/* Face features */}
      <ellipse cx="84" cy="120" rx="3.5" ry="4" fill="#b0a080" opacity="0.4" />
      <ellipse cx="116" cy="120" rx="3.5" ry="4" fill="#b0a080" opacity="0.4" />
      <path d="M79 110 Q84 107 89 110" stroke="#b0a080" strokeWidth="1.5" strokeLinecap="round" opacity="0.3" />
      <path d="M111 110 Q116 107 121 110" stroke="#b0a080" strokeWidth="1.5" strokeLinecap="round" opacity="0.3" />
      <path d="M100 126 Q98 134 100 138" stroke="#b0a080" strokeWidth="1.2" strokeLinecap="round" opacity="0.28" />
      <path d="M89 148 Q100 156 111 148" stroke="#b0a080" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
      {/* Delicate earring */}
      <circle cx="56" cy="128" r="2.5" fill="#c2b093" opacity="0.5" />
      <circle cx="144" cy="128" r="2.5" fill="#c2b093" opacity="0.5" />
      {/* Bottom fade */}
      <linearGradient id="fade-ada" x1="0" y1="0" x2="0" y2="1">
        <stop offset="55%" stopColor="transparent" />
        <stop offset="100%" stopColor="#e8e0d4" />
      </linearGradient>
      <rect y="180" width="200" height="100" fill="url(#fade-ada)" />
    </svg>
  );
}

const GOLD_DEEP = "#a8956d";
const GOLD      = "#c2b093";

/* ── Cem Bey — real photo with sepia tone, graceful fallback to silhouette ── */
function CemPhotoCard({ isActive }: { isActive: boolean }) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    // Fallback: warm silhouette (same sepia style as Ada)
    return (
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: "3/4", maxHeight: "220px" }}>
        <div className="absolute inset-0">
          <svg viewBox="0 0 200 280" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="200" height="280" fill="#ede8dc" />
            <ellipse cx="100" cy="-10" rx="110" ry="70" fill="white" opacity="0.18" />
            <path d="M40 280 L40 210 Q60 200 100 195 Q140 200 160 210 L160 280Z" fill="#d6ccb8" />
            <path d="M100 195 L90 218 L100 225 L110 218Z" fill="#c4b89e" />
            <rect x="86" y="155" width="28" height="48" rx="10" fill="#d6ccb8" />
            <ellipse cx="100" cy="125" rx="48" ry="52" fill="#d6ccb8" />
            <path d="M52 112 Q54 68 100 62 Q146 68 148 112 Q140 70 100 66 Q60 70 52 112Z" fill="#b8a882" />
            <path d="M52 112 Q45 100 48 86 Q56 66 100 60" stroke="#b8a882" strokeWidth="12" strokeLinecap="round" />
            <ellipse cx="148" cy="112" rx="4" ry="14" fill="#c8b894" opacity="0.4" />
            <ellipse cx="85" cy="124" rx="4" ry="4.5" fill="#b0a080" opacity="0.45" />
            <ellipse cx="115" cy="124" rx="4" ry="4.5" fill="#b0a080" opacity="0.45" />
            <path d="M100 128 Q98 136 100 140" stroke="#b0a080" strokeWidth="1.2" strokeLinecap="round" opacity="0.3" />
            <path d="M90 148 Q100 156 110 148" stroke="#b0a080" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
            <ellipse cx="100" cy="155" rx="28" ry="12" fill="#a89472" opacity="0.18" />
            <linearGradient id="fade-cem-fb" x1="0" y1="0" x2="0" y2="1">
              <stop offset="60%" stopColor="transparent" />
              <stop offset="100%" stopColor="#ede8dc" />
            </linearGradient>
            <rect y="180" width="200" height="100" fill="url(#fade-cem-fb)" />
          </svg>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-white to-transparent" />
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: "3/4", maxHeight: "220px" }}>
      <div
        className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        style={{ filter: isActive ? "sepia(5%) contrast(1.05)" : "sepia(22%) contrast(1.04) brightness(0.97)" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/cem.jpg"
          alt="Cem Bey — Baş Berber & Kurucu"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-top transition-all duration-700"
        />
      </div>
      <div
        className="absolute inset-0 transition-opacity duration-700 group-hover:opacity-0"
        style={{ background: "linear-gradient(to bottom, rgba(168,149,109,0.08) 0%, transparent 50%)" }}
      />
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent" />
    </div>
  );
}

/* ── Ada photo card content ── */
function AdaPhotoCard() {
  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: "3/4", maxHeight: "220px" }}>
      <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.03]">
        <AdaSilhouette />
      </div>
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: `radial-gradient(ellipse at 50% 0%, rgba(194,176,147,0.22) 0%, transparent 65%)` }} />
      <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-white to-transparent" />
    </div>
  );
}

export default function BarberSelection({ activeBarber, onSelect }: BarberSelectionProps) {
  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold text-stone-800 mb-1.5 tracking-tight">Berber Seçin</h2>
      <p className="text-stone-500 mb-8 text-sm">Deneyiminizi kişiselleştirmek için ustanızı seçin</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {BARBERS.map((barber) => {
          const isActive = activeBarber?.id === barber.id;
          const isCem = barber.id === "cem";

          return (
            <button
              key={barber.id}
              onClick={() => onSelect(barber)}
              className={`relative group text-left rounded-2xl overflow-hidden border-2 transition-all duration-300 focus:outline-none cursor-pointer
                ${isActive
                  ? "border-amber-600 shadow-xl shadow-amber-500/12 scale-[1.01] animate-border-glow"
                  : "border-stone-300/60 shadow-lg hover:border-amber-600 hover:shadow-xl hover:shadow-amber-500/12 hover:scale-[1.01]"}`}
            >
              {/* Portrait */}
              {isCem ? <CemPhotoCard isActive={isActive} /> : <AdaPhotoCard />}

              {/* Active badge */}
              {isActive && (
                <div className="absolute top-3 right-3 z-10 bg-white rounded-full p-0.5 shadow-md">
                  <CheckCircle2 className="w-5 h-5" style={{ color: GOLD_DEEP }} strokeWidth={2} />
                </div>
              )}

              {/* Card body */}
              <div className={`bg-white px-5 py-4 border-t transition-colors duration-300 ${isActive ? "border-amber-200/80" : "border-stone-200/60"}`}>
                <h3 className="text-base font-bold text-stone-800 mb-0.5">{barber.name}</h3>
                <p className="text-[11px] font-bold tracking-widest uppercase mb-2" style={{ color: GOLD_DEEP }}>
                  {barber.title}
                </p>
                <div className="flex items-center gap-1.5">
                  {isCem
                    ? <Scissors className="w-3.5 h-3.5 flex-shrink-0" style={{ color: GOLD }} />
                    : <Sparkles className="w-3.5 h-3.5 flex-shrink-0" style={{ color: GOLD }} />}
                  <p className="text-stone-500 text-xs font-medium">{barber.specialty}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
