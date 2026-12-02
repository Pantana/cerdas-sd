import type { Metadata, Viewport } from "next";
import { Nunito, Quicksand } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-nunito",
  display: "swap",
});

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-quicksand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CerdasSD: Latihan Ulangan Interaktif SD & MI Kelas 1-6",
  description:
    "Aplikasi latihan ulangan adaptif Kurikulum Merdeka SD Negeri dan Madrasah Ibtidaiyah (MI) kelas 1-6 yang ringan, interaktif, dan ramah anak di HP Android maupun laptop.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#FFFDF7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${nunito.variable} ${quicksand.variable}`}>
      <body className="min-h-screen bg-cream text-slate-900 font-sans antialiased selection:bg-sky-200">
        {children}
      </body>
    </html>
  );
}
