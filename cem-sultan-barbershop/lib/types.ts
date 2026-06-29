export type AppointmentStatus = "pending" | "confirmed" | "cancelled" | "completed";

export interface Barber {
  id: string;
  name: string;
  title: string;
  specialty: string;
  avatar: string; // initials
  color: string;
}

export interface Service {
  id: string;
  name: string;
  duration: number; // minutes
  price: number; // TL
  description: string;
}

export interface TimeSlot {
  time: string; // "09:30"
  available: boolean;
}

export interface Appointment {
  id: string;
  barberId: string;
  barberName: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  serviceDuration: number;
  date: string; // "2024-01-15"
  time: string; // "10:30"
  customerName: string;
  customerPhone: string;
  customerNote: string;
  status: AppointmentStatus;
  createdAt: string; // ISO string
}

export interface BookingState {
  step: number;
  selectedBarber: Barber | null;
  selectedService: Service | null;
  selectedDate: string | null;
  selectedTime: string | null;
  customerName: string;
  customerPhone: string;
  customerNote: string;
}
