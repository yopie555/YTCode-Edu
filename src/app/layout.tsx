import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "YTCode Edu — Platform Belajar Programming Fundamental",
  description:
    "Platform belajar pemrograman dasar interaktif untuk mahasiswa: ketik sintaks langsung tanpa copy-paste, uji kode otomatis, dan pantau progres kelas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-dvh flex flex-col antialiased">
        {children}
      </body>
    </html>
  );
}
