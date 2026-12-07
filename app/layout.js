// app/layout.js
// What it does: the frame around every page — top navigation bar
// (Home, Students, Batches, Attendance, Progress, Fees, Login) and
// the demo-mode note. Tables used: none.
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import DemoBanner from "../components/DemoBanner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Education ERP — Online Academy",
  description: "Simple ERP for a small online academy: students, classes, attendance, progress and fees.",
};

const links = [
  ["Home", "/"],
  ["Students", "/students"],
  ["Batches", "/batches"],
  ["Attendance", "/attendance"],
  ["Progress", "/progress"],
  ["Fees", "/fees"],
  ["Login", "/login"],
];

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-zinc-50">
        <header className="bg-teal-700 text-white">
          <nav className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap gap-x-5 gap-y-2 items-center">
            <span className="font-bold text-lg mr-2">Education ERP</span>
            {links.map(([label, href]) => (
              <a key={href} href={href} className="hover:underline text-sm">
                {label}
              </a>
            ))}
          </nav>
        </header>
        <DemoBanner />
        <main className="max-w-5xl w-full mx-auto px-4 py-6 flex-1">{children}</main>
        <footer className="text-center text-xs text-zinc-500 py-4">
          Fees in PKR only · Classes on Google Meet
        </footer>
      </body>
    </html>
  );
}
