import type { Metadata } from "next";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export const metadata: Metadata = {
  title: "Dashboard — EcoTrack Household Carbon Calculator",
  description:
    "View your household Home Energy emissions trend, breakdown across electricity, heating, cooling, and appliances, and monthly utility bill logs.",
};

export default function DashboardPage() {
  return <DashboardClient />;
}
