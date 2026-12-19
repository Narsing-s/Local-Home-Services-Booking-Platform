import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "KaamSetu — Trusted local home services",
  description: "Book verified local painters, plumbers, masons and electricians. Clear requests, admin-confirmed bookings and on-site work estimates."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}