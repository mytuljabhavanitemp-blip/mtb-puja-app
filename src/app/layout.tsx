import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { ClientLayout } from "@/components/ClientLayout";
import "@/bones/registry";
import { SpeedInsights } from "@vercel/speed-insights/next";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "myTuljabhavani - Book Your Spiritual Experience",
  description: "Official portal for myTuljabhavani temple services and bookings.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={nunito.variable} suppressHydrationWarning>
        <ClientLayout>
          {children}
        </ClientLayout>
        <SpeedInsights />
      </body>
    </html>
  );
}
