"use client";

import { useState, useEffect, useCallback } from "react";
import { X, Zap, User, Phone, Clock, CalendarDays, Check } from "lucide-react";
import { BARBERS, generateTimeSlots, getNext7Days, DAY_NAMES_TR, MONTH_NAMES_TR } from "@/lib/constants";
import { saveAppointment, generateId, getAppointments } from "@/lib/storage";
import { Appointment } from "@/lib/types";

interface EsnafModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  preselectedBarberId?: string;
}

const GOLD      = "#c2b093";
const GOLD_DEEP = "#a8956d";

function formatKey(d: Date): string {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function EsnafModal({ isOpen, onClose, onSaved, preselectedBarberId }: EsnafModalProps) {
  const [barberId, setBarberId] = useState(preselectedBarberId ?? BARBERS[0].id);
  const [date, setDate] = useState<string>(formatKey(new Date()));
  const [time, setTime] = useState<string>("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const days = getNext7Days();
  const allSlots = generateTimeSlots();

  const getBooked = useCallback((): Set<string> => {
    const apts = getAppointments().filter(
      (a: Appointment) =>
        a.date === date &&
        a.barberId === barberId &&
        (a.status === "pending" || a.status === "confirmed")
    );
    return new Set(apts.map((a: Appointment) => a.time));
  }, [date, barberId]);

  const [bookedSet, setBookedSet] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (isOpen) setBookedSet(getBooked());
  }, [isOpen, date, barberId, getBooked]);

  useEffect(() => {
    if (isOpen) {
      setBarberId(preselectedBarberId ?? BARBERS[0].id);
      setDate(formatKey(new Date()));
      setTime(""); setName(""); setPhone("");
      setSaving(false); setSuccess(false);
    }
  }, [isOpen, preselectedBarberId]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const canSave = name.trim().length > 1 && phone.trim().length >= 7 && time !== "";

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    const barber = BARBERS.find((b) => b.id === barberId)!;
    const apt: Appointment = {
      id: generateId(),
      barberId: barber.id,
      barberName: barber.name,
      serviceId: "walkin",
      serviceName: "Esnaf Modu – Anlık Randevu",
      servicePrice: 0,
      serviceDuration: 30,
      date, time,
      customerName: name.trim(),
      customerPhone: phone.trim(),
      customerNote: "🪒 Esnaf modu ile eklendi",
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };
    saveAppointment(apt);
    await new Promise((r) => setTimeout(r, 500));
    setSaving(false);
    setSuccess(true);
    setBookedSet((prev) => new Set([...prev, time]));
    setTimeout(() => { onSaved(); onClose(); }, 1200);
  };

  if (!isOpen) return null;

  const inputClass =
    "w-full bg-white/90 border border-stone-200/80 rounded-xl px-4 py-3 text-stone-800 placeholder-stone-300 text-sm " +
    "focus:outline-none focus:border-[#c2b093] focus:shadow-[0_0_0_3px_rgba(194,176,147,0.15)] transition-all duration-300";

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm" onClick={onClose} />

      {/* Modal — white glassmorphism */}
      <div className="relative w-full sm:max-w-lg mx-0 sm:mx-4 bg-white/95 border border-stone-200/80 rounded-t-3xl sm:rounded-3xl shadow-[0_8px_64px_rgba(0,0,0,0.12)] overflow-hidden backdrop-blur-md">
        {/* Gold top accent */}
        <div className="h-[3px] w-full" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `rgba(194,176,147,0.12)`, border: `1px solid rgba(194,176,147,0.3)` }}>
              <Zap className="w-4.5 h-4.5" style={{ color: GOLD_DEEP }} strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="text-stone-800 font-bold text-base leading-tight">Esnaf Modu</h2>
              <p className="text-stone-400 text-xs">Anlık müşteri sıkıştır</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg border border-stone-200 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:border-stone-300 transition-all duration-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-5 max-h-[75vh] overflow-y-auto scrollbar-hide">
          {/* Barber */}
          <div>
            <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2">Berber</label>
            <div className="flex gap-2">
              {BARBERS.map((b) => (
                <button
                  key={b.id}
                  onClick={() => { setBarberId(b.id); setTime(""); }}
                  className={`flex-1 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-200
                    ${barberId === b.id
                      ? "border-[#c2b093] bg-[#c2b093]/10 text-stone-800"
                      : "border-stone-200 bg-white/80 text-stone-500 hover:border-stone-300"}`}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="flex items-center gap-1.5 text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2">
              <CalendarDays className="w-3 h-3" /> Tarih
            </label>
            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
              {days.map((d) => {
                const key = formatKey(d);
                const isActive = date === key;
                return (
                  <button key={key} onClick={() => { setDate(key); setTime(""); }}
                    className={`flex-shrink-0 flex flex-col items-center justify-center w-14 h-16 rounded-xl border text-center transition-all duration-200
                      ${isActive ? "border-[#c2b093] bg-[#c2b093]/10 text-stone-800" : "border-stone-200 bg-white/70 text-stone-500 hover:border-stone-300"}`}
                  >
                    <span className="text-[9px] font-semibold uppercase">{DAY_NAMES_TR[d.getDay()]}</span>
                    <span className="text-lg font-bold leading-tight">{d.getDate()}</span>
                    <span className="text-[9px]">{MONTH_NAMES_TR[d.getMonth()]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time */}
          <div>
            <label className="flex items-center gap-1.5 text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2">
              <Clock className="w-3 h-3" /> Saat
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {allSlots.map((slot) => {
                const isBooked = bookedSet.has(slot);
                const isActive = time === slot;
                return isBooked ? (
                  <div key={slot} className="flex items-center justify-center h-9 rounded-lg text-[10px] text-stone-300 bg-stone-50 border border-stone-100 cursor-not-allowed select-none line-through">
                    {slot}
                  </div>
                ) : (
                  <button key={slot} onClick={() => setTime(slot)}
                    className={`flex items-center justify-center h-9 rounded-lg text-[10px] font-semibold border transition-all duration-150
                      ${isActive
                        ? "border-[#c2b093] bg-[#c2b093]/15 text-stone-800"
                        : "border-stone-200/80 bg-white/70 text-stone-500 hover:border-[#c2b093]/50 hover:text-stone-700"}`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Name & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2">
                <User className="w-3 h-3" /> Ad Soyad
              </label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ahmet Yılmaz" className={inputClass} />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2">
                <Phone className="w-3 h-3" /> Telefon
              </label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0532 000 00 00" className={inputClass} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 pt-2 border-t border-stone-100">
          <button
            onClick={handleSave}
            disabled={!canSave || saving || success}
            className={`w-full py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all duration-300 flex items-center justify-center gap-2
              ${canSave && !saving && !success
                ? "text-white hover:shadow-[0_4px_20px_rgba(168,149,109,0.35)] hover:scale-[1.01] active:scale-[0.99]"
                : success
                ? "bg-emerald-50 border border-emerald-200 text-emerald-600"
                : "bg-stone-100 text-stone-300 cursor-not-allowed"}`}
            style={canSave && !saving && !success ? { background: `linear-gradient(135deg, ${GOLD}, ${GOLD_DEEP})` } : {}}
          >
            {success ? (
              <><Check className="w-4 h-4" /> Saat Kilitlendi!</>
            ) : saving ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Kaydediliyor...</>
            ) : (
              <><Zap className="w-4 h-4" /> Müşteriyi Sıkıştır</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
