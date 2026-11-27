import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { HomeEnergyCalculator } from "@/components/calculator/HomeEnergyCalculator";

export const metadata: Metadata = {
  title: "Home Energy Calculator — EcoTrack",
  description:
    "Calculate your household greenhouse gas footprint from monthly electricity, heating fuel, air conditioning, and appliance efficiency.",
};

function CalculatorFallback() {
  return (
    <div className="p-6 max-w-7xl mx-auto w-full space-y-6">
      <Skeleton className="h-10 w-72" />
      <div className="grid lg:grid-cols-12 gap-6">
        <Skeleton className="lg:col-span-7 h-[520px] rounded-xl" />
        <Skeleton className="lg:col-span-5 h-[520px] rounded-xl" />
      </div>
    </div>
  );
}

export default function CalculatorPage() {
  return (
    <Suspense fallback={<CalculatorFallback />}>
      <HomeEnergyCalculator />
    </Suspense>
  );
}
