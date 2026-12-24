import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "KaamSetu — Local services and Poojari bookings",
  description: "Book local home-service professionals and Poojaris. Track requests, connect with verified partners and manage bookings with KaamSetu."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}