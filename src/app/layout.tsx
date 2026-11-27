import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "EcoTrack - AI-Powered Carbon Footprint Monitoring",
  description:
    "Track Your Carbon. Save Your Costs. Stay Compliant. EcoTrack helps SMBs monitor and reduce their carbon footprint with AI-powered insights.",
  openGraph: {
    title: "EcoTrack - AI-Powered Carbon Footprint Monitoring",
    description:
      "Track Your Carbon. Save Your Costs. Stay Compliant. EcoTrack helps SMBs monitor and reduce their carbon footprint with AI-powered insights.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
