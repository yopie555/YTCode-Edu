import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "YTCode Edu — Ngoding dari Nol, Dibimbing Sampai Bisa",
  description:
    "Platform belajar pemrograman dasar interaktif untuk mahasiswa: pelajari HTML, CSS, dan JavaScript langkah demi langkah tanpa copy-paste, uji kode otomatis, dan pantau progres kelas.",
  icons: {
    icon: [
      { url: "/assets/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/assets/favicon-64.png", sizes: "64x64", type: "image/png" },
    ],
    apple: [{ url: "/assets/favicon-180.png", sizes: "180x180", type: "image/png" }],
  },
};

const COLOR_SCHEME_INIT = `try{var m=document.querySelector('meta[name="color-scheme"]');if(m){var s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark")m.content=s;}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_INIT }} />
      </head>
      <body className="min-h-dvh flex flex-col antialiased">
        {children}
      </body>
    </html>
  );
}
