import { Barber, Service } from "./types";

export const BARBERS: Barber[] = [
  {
    id: "cem",
    name: "Cem Bey",
    title: "Baş Berber & Kurucu",
    specialty: "Klasik Kesimler, Sakal Tasarımı",
    avatar: "CB",
    color: "#d4af37",
  },
  {
    id: "ada",
    name: "Ada Hanım",
    title: "Uzman Stilist",
    specialty: "Saç Boyama, Cilt Bakımı",
    avatar: "AH",
    color: "#af9b7d",
  },
];

export const SERVICES: Service[] = [
  {
    id: "haircut",
    name: "Saç Kesimi & Yıkama",
    duration: 30,
    price: 450,
    description: "Profesyonel kesim, şampuanlama ve fön uygulaması",
  },
  {
    id: "beard",
    name: "Sakal Tasarımı & Sıcak Havlu",
    duration: 20,
    price: 300,
    description: "Hassas sakal şekillendirme, sıcak havlu ve losyon ritüeli",
  },
  {
    id: "combo",
    name: "Premium Saç & Sakal Kombin",
    duration: 50,
    price: 700,
    description: "Tam deneyim: Kesim + sakal bakımı + sıcak havlu paketi",
  },
  {
    id: "color",
    name: "Saç Boyama & Renklendirme",
    duration: 60,
    price: 800,
    description: "Profesyonel tints, highlights ve renk düzeltme hizmetleri",
  },
  {
    id: "skin",
    name: "Cilt Bakımı & Maske",
    duration: 30,
    price: 350,
    description: "Derin temizlik, nemlendirici maske ve cilt tonu eşitleme",
  },
];

// Working hours: Monday-Saturday 09:30-20:00, Sunday closed
export const WORKING_DAYS = [1, 2, 3, 4, 5, 6]; // 0=Sunday, 1=Monday...6=Saturday

export const WORKING_HOURS_START = "09:30";
export const WORKING_HOURS_END = "19:30"; // last slot

export function generateTimeSlots(): string[] {
  const slots: string[] = [];
  let hour = 9;
  let minute = 30;

  while (hour < 20 || (hour === 19 && minute <= 30)) {
    const h = hour.toString().padStart(2, "0");
    const m = minute.toString().padStart(2, "0");
    slots.push(`${h}:${m}`);

    minute += 30;
    if (minute >= 60) {
      minute = 0;
      hour++;
    }
  }

  return slots;
}

// getBookedSlots has been intentionally removed.
// Slot blocking is now driven exclusively by real localStorage appointments.

export function getNext7Days(): Date[] {
  const days: Date[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    if (WORKING_DAYS.includes(d.getDay())) {
      days.push(d);
      if (days.length === 7) break;
    }
  }
  return days;
}

export const DAY_NAMES_TR = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
export const MONTH_NAMES_TR = [
  "Oca", "Şub", "Mar", "Nis", "May", "Haz",
  "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara",
];
