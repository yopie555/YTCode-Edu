import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "YTCode Edu — Ngoding dari Nol, Dibimbing Sampai Bisa",
    short_name: "YTCode Edu",
    description:
      "Platform belajar pemrograman dasar interaktif untuk mahasiswa: HTML5, CSS3, dan JavaScript tanpa copy-paste.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFBF5",
    theme_color: "#162E5A",
    icons: [
      {
        src: "/assets/favicon-180.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/assets/favicon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
