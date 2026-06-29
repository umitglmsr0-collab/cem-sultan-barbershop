"use client";

import { useState, useEffect, useRef } from "react";
import {
  getNext7Days, generateTimeSlots,
  DAY_NAMES_TR, MONTH_NAMES_TR,
} from "@/lib/constants";
import { getAppointments } from "@/lib/storage";
import { Barber } from "@/lib/types";
import { CalendarDays, Clock, Lock } from "lucide-react";

interface DateTimeSelectionProps {
  selectedDate: string | null;
  selectedTime: string | null;
  activeBarber: Barber | null;
  onDateSelect: (date: string) => void;
  onTimeSelect: (time: string) => void;
}

const GOLD      = "#c2b093";
const GOLD_DEEP = "#a8956d";

export default function DateTimeSelection({
  selectedDate, selectedTime, activeBarber, onDateSelect, onTimeSelect,
}: DateTimeSelectionProps) {
  const days = getNext7Days();
  const allSlots = generateTimeSlots();
  const [slotsVisible, setSlotsVisible] = useState(false);
  const prevKey = useRef<string>("");

  const formatDateKey = (d: Date) => {
    const y = d.getFullYear();
    const m = (d.getMonth() + 1).toString().padStart(2, "0");
    const day = d.getDate().toString().padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  /**
   * Only real appointments from localStorage block slots.
   * No synthetic/mock occupancy — clean slate for every new salon day.
   */
  const getRealBookedSlots = (): Set<string> => {
    if (!selectedDate) return new Set<string>();
    const barberId = activeBarber?.id ?? "cem";
    const booked = new Set<string>();
    getAppointments()
      .filter(
        (a) =>
          a.date === selectedDate &&
          a.barberId === barberId &&
          (a.status === "pending" || a.status === "confirmed")
      )
      .forEach((a) => booked.add(a.time));
    return booked;
  };

  const bookedSlots = getRealBookedSlots();

  // Fade-in animation when date or barber changes
  useEffect(() => {
    const key = `${selectedDate}-${activeBarber?.id}`;
    if (key !== prevKey.current) {
      setSlotsVisible(false);
      const t = setTimeout(() => setSlotsVisible(true), 80);
      prevKey.current = key;
      return () => clearTimeout(t);
    }
  }, [selectedDate, activeBarber?.id]);

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold text-stone-800 mb-1.5 tracking-tight">
        Tarih & Saat Seçin
      </h2>
      <p className="text-stone-500 mb-8 text-sm">
        Uygunluğunuza göre gün ve saatinizi belirleyin
        {activeBarber && (
          <span className="ml-1 font-semibold" style={{ color: GOLD_DEEP }}>
            · {activeBarber.name}
          </span>
        )}
      </p>

      {/* ── Date Strip ── */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <CalendarDays className="w-3.5 h-3.5" style={{ color: GOLD }} />
          <p className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Tarih Seçin</p>
        </div>

        <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory -mx-1 px-1">
          {days.map((d) => {
            const key = formatDateKey(d);
            const isActive = selectedDate === key;
            const isToday = formatDateKey(d) === formatDateKey(new Date());

            return (
              <button
                key={key}
                onClick={() => { onDateSelect(key); onTimeSelect(""); }}
                className={`flex-shrink-0 snap-start flex flex-col items-center justify-center w-16 h-20 rounded-xl border-2 transition-all duration-300 focus:outline-none cursor-pointer
                  ${isActive
                    ? "border-amber-600 bg-amber-50 shadow-lg shadow-amber-500/10 scale-[1.01]"
                    : "border-stone-300/60 bg-white shadow-md hover:border-amber-600/50 hover:shadow-amber-500/10 hover:scale-[1.01]"}`}
              >
                <span
                  className={`text-[10px] font-bold uppercase tracking-wide mb-1 ${
                    isActive ? "text-amber-700" : "text-stone-400"
                  }`}
                >
                  {DAY_NAMES_TR[d.getDay()]}
                </span>
                <span
                  className={`text-xl font-bold leading-tight ${
                    isActive ? "text-stone-900" : "text-stone-700"
                  }`}
                >
                  {d.getDate()}
                </span>
                <span
                  className={`text-[10px] font-medium ${
                    isActive ? "text-amber-600" : "text-stone-300"
                  }`}
                >
                  {MONTH_NAMES_TR[d.getMonth()]}
                </span>
                {isToday && (
                  <div
                    className="w-1.5 h-1.5 rounded-full mt-1"
                    style={{ backgroundColor: GOLD }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Time Slots ── */}
      {selectedDate ? (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-3.5 h-3.5" style={{ color: GOLD }} />
            <p className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Saat Seçin</p>

            {bookedSlots.size > 0 && (
              <span className="ml-auto flex items-center gap-3 text-[10px] text-stone-400">
                <span className="flex items-center gap-1.5">
                  <Lock className="w-2.5 h-2.5 text-stone-300" />
                  Dolu
                </span>
                <span className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-2.5 h-2.5 rounded border"
                    style={{ borderColor: `${GOLD}80`, background: `${GOLD}18` }}
                  />
                  Boş
                </span>
              </span>
            )}
          </div>

          <div
            className={`grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2 transition-all duration-300 ${
              slotsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
            }`}
          >
            {allSlots.map((slot) => {
              const isBooked = bookedSlots.has(slot);
              const isActive = selectedTime === slot;

              if (isBooked) {
                return (
                  <div
                    key={slot}
                    title="Bu saat dolu"
                    className="relative flex items-center justify-center h-11 rounded-xl border-2 border-stone-200/80 bg-stone-100/60 text-stone-300 text-xs font-medium cursor-not-allowed select-none overflow-hidden"
                  >
                    <span className="line-through decoration-stone-300">{slot}</span>
                    <Lock className="absolute top-1 right-1 w-2.5 h-2.5 text-stone-300" />
                  </div>
                );
              }

              return (
                <button
                  key={slot}
                  onClick={() => onTimeSelect(slot)}
                  className={`flex items-center justify-center h-11 rounded-xl border-2 text-xs font-semibold transition-all duration-200 focus:outline-none cursor-pointer
                    ${isActive
                      ? "border-amber-600 bg-amber-50 text-stone-900 shadow-lg shadow-amber-500/10 scale-[1.02]"
                      : "border-stone-300/60 bg-white text-stone-700 shadow-sm hover:border-amber-600/60 hover:shadow-amber-500/10 hover:bg-amber-50/40 hover:scale-[1.01] hover:text-stone-900"}`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-14 rounded-2xl border-2 border-stone-200/80 bg-white/60 shadow-inner">
          <CalendarDays className="w-9 h-9 text-stone-300 mb-3" />
          <p className="text-stone-500 text-sm font-semibold">Önce bir gün seçin</p>
          <p className="text-stone-300 text-xs mt-1">Müsait saatler listelenecek</p>
        </div>
      )}
    </div>
  );
}
