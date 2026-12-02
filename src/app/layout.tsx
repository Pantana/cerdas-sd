import type { Metadata, Viewport } from "next";
import "./globals.css";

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
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800&family=Quicksand:wght@600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-cream text-slate-900 font-sans antialiased selection:bg-sky-200">
        {children}
      </body>
    </html>
  );
}
