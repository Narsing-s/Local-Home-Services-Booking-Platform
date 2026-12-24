export type BookingStatus = "pending" | "approved" | "rejected" | "assigned" | "in_progress" | "completed" | "cancelled";
export type Booking = {
  id: string; created_at: string; customer_name: string; phone: string; service: string; customer_user_id?: string | null; provider_id?: string | null; provider_job_status?: "assigned" | "accepted" | "on_the_way" | "started" | "completed";
  work_type: string; description: string; area: string; address: string;
  preferred_date: string; preferred_time: string; photo_url?: string | null;
  status: BookingStatus; booking_fee: number; payment_status: "unpaid" | "paid" | "waived";
  worker_name?: string | null; admin_note?: string | null; cancelled_at?: string | null;
};
const KEY = "kaamsetu_bookings_v1";
export function readDemoBookings(): Booking[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) || "[]") as Booking[]; } catch { return []; }
}
export function writeDemoBookings(items: Booking[]) {
  if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(items));
}
export function makeId() { return `KS-${Date.now().toString().slice(-7)}`; }