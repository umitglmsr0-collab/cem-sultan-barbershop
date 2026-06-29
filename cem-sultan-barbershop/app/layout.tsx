import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cem Sultan Bakırcı By Michael | Randevu Al",
  description:
    "İstanbul'un en elit berber salonunda yerinizi ayırtın. Cem Sultan Bakırcı By Michael — premium saç ve sakal bakımı hizmetleri.",
  keywords: "berber, saç kesimi, sakal, istanbul, randevu, Cem Sultan Bakırcı",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#fbfaf7]">{children}</body>
    </html>
  );
}
