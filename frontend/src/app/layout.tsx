import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/lib/providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "GlucoTwin — Patient-Specific Glucose-Risk Digital Twin",
  description:
    "A clinician-facing Digital Twin platform that fuses historical electronic health records with dynamic glucose and wearable data to demonstrate patient-specific glucose-risk prediction.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className={`${inter.className} min-h-full bg-[#F5F8FC] text-slate-800 antialiased selection:bg-[#17BFA0]/20 selection:text-[#0D1726]`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
