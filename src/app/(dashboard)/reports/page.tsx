import type { Metadata } from "next";
import { ReportsClient } from "@/components/reports/ReportsClient";

export const metadata: Metadata = {
  title: "Reports & Export — EcoTrack",
  description:
    "Review your consolidated household Home Energy carbon summary, ranked efficiency action plan, and export CSV reports.",
};

export default function ReportsPage() {
  return <ReportsClient />;
}
