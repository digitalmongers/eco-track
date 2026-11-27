"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionInfoTooltip } from "@/components/dashboard/SectionInfoTooltip";
import type { HomeEnergyBreakdown } from "@/lib/home-energy/types";

const chartConfig = {
  tonnes: {
    label: "Annual CO₂e (tonnes)",
    color: "var(--chart-1)",
  },
  current: {
    label: "Current Profile",
    color: "var(--chart-2)",
  },
  optimized: {
    label: "With Upgrades",
    color: "var(--chart-1)",
  },
  regional: {
    label: "Regional Avg",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig;

interface EfficiencyComparisonChartProps {
  breakdown?: HomeEnergyBreakdown;
  isLoading?: boolean;
}

export function EfficiencyComparisonChart({
  breakdown,
  isLoading = false,
}: EfficiencyComparisonChartProps) {
  const data = breakdown
    ? [
        {
          scenario: "Current",
          tonnes: breakdown.annualizedTonnes,
          fill: "var(--color-current)",
        },
        {
          scenario: "Optimized",
          tonnes: breakdown.optimizedAnnualTonnes,
          fill: "var(--color-optimized)",
        },
        {
          scenario: "Regional Avg",
          tonnes: Math.round(((breakdown.regionalBaselineMonthlyKg * 12) / 1000) * 100) / 100,
          fill: "var(--color-regional)",
        },
      ]
    : [];

  return (
    <Card className="border border-border bg-card card-shadow">
      <CardHeader>
        <div className="flex items-center gap-1.5">
          <CardTitle className="text-base font-semibold text-card-foreground">
            Annual Reduction Potential
          </CardTitle>
          <SectionInfoTooltip
            label="Annual Reduction Potential"
            description="Compares your current annualized footprint against a simulated upgraded home (with recommended efficiency improvements) and the regional household average."
          />
        </div>
        <CardDescription>
          Projected annual tonnes CO₂e with recommended efficiency upgrades
        </CardDescription>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : !breakdown ? (
          <div className="h-64 flex items-center justify-center text-sm text-muted-foreground text-center px-6">
            Add a home energy reading to simulate annual upgrade savings.
          </div>
        ) : (
          <div className="space-y-4">
            <ChartContainer config={chartConfig} className="h-56 w-full">
              <BarChart
                accessibilityLayer
                data={data}
                margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="scenario"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  width={40}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Bar dataKey="tonnes" radius={[6, 6, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ChartContainer>

            <p className="text-xs text-muted-foreground">
              Potential annual reduction:{" "}
              <span className="font-mono font-semibold text-primary tabular-nums">
                -{breakdown.potentialAnnualSavingsKg.toLocaleString()} kg CO₂e
              </span>{" "}
              <span aria-hidden="true">·</span> Est. savings{" "}
              <span className="font-mono font-semibold text-card-foreground tabular-nums">
                ${breakdown.potentialAnnualCostSavedUsd.toLocaleString()}/yr
              </span>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
