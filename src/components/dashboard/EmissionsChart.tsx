"use client";

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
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
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionInfoTooltip } from "@/components/dashboard/SectionInfoTooltip";
import { formatMonthLabel } from "@/lib/home-energy/calculator";
import type { EnergyLogEntry } from "@/lib/home-energy/types";

const chartConfig = {
  householdKg: {
    label: "Your Household (kg CO₂e)",
    color: "var(--chart-1)",
  },
  baselineKg: {
    label: "Regional Average (kg CO₂e)",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig;

interface EmissionsChartProps {
  entries: EnergyLogEntry[];
  isLoading?: boolean;
}

const EmissionsChart = ({ entries, isLoading = false }: EmissionsChartProps) => {
  const chartData = entries.map((entry) => ({
    month: formatMonthLabel(entry.input.month),
    householdKg: entry.result.totalMonthlyKg,
    baselineKg: entry.result.regionalBaselineMonthlyKg,
  }));

  return (
    <Card className="border border-border bg-card card-shadow">
      <CardHeader>
        <div className="flex items-center gap-1.5">
          <CardTitle className="text-base font-semibold text-card-foreground">
            Monthly Home Energy Trend
          </CardTitle>
          <SectionInfoTooltip
            label="Monthly Home Energy Trend"
            description="Plots your logged monthly home energy emissions over time against the dashed regional household benchmark so you can spot seasonal spikes and track reductions."
          />
        </div>
        <CardDescription>
          Logged monthly emissions compared to your regional household average
        </CardDescription>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <Skeleton className="h-72 w-full rounded-lg" />
        ) : chartData.length === 0 ? (
          <div className="h-72 flex items-center justify-center text-sm text-muted-foreground text-center px-6">
            Log at least one monthly utility bill in the calculator to visualize
            your home energy trend.
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-72 w-full">
            <LineChart
              accessibilityLayer
              data={chartData}
              margin={{ top: 12, right: 16, left: 0, bottom: 4 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={44}
              />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Line
                type="monotone"
                dataKey="householdKg"
                stroke="var(--color-householdKg)"
                strokeWidth={2.5}
                dot={{ fill: "var(--color-householdKg)", r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="baselineKg"
                stroke="var(--color-baselineKg)"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            </LineChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default EmissionsChart;