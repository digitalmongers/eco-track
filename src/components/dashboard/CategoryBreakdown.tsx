"use client";

import { Pie, PieChart } from "recharts";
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
  value: {
    label: "kg CO₂e / mo",
  },
  electricity: {
    label: "Electricity",
    color: "var(--chart-1)",
  },
  heating: {
    label: "Heating",
    color: "var(--chart-2)",
  },
  cooling: {
    label: "Cooling",
    color: "var(--chart-3)",
  },
  appliances: {
    label: "Appliances",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig;

interface CategoryBreakdownProps {
  breakdown?: HomeEnergyBreakdown;
  subtitle?: string;
  isLoading?: boolean;
  compact?: boolean;
}

const CategoryBreakdown = ({
  breakdown,
  subtitle = "Latest monthly breakdown (kg CO₂e)",
  isLoading = false,
  compact = false,
}: CategoryBreakdownProps) => {
  const segments = breakdown
    ? [
        {
          key: "electricity",
          name: "Electricity",
          value: breakdown.electricityKg,
          fill: "var(--color-electricity)",
        },
        {
          key: "heating",
          name: "Heating",
          value: breakdown.heatingKg,
          fill: "var(--color-heating)",
        },
        {
          key: "cooling",
          name: "Cooling",
          value: breakdown.coolingKg,
          fill: "var(--color-cooling)",
        },
        {
          key: "appliances",
          name: "Appliances",
          value: breakdown.appliancesKg,
          fill: "var(--color-appliances)",
        },
      ]
    : [];

  const total = segments.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card className="border border-border bg-card card-shadow">
      <CardHeader className={compact ? "pb-3" : undefined}>
        <div className="flex items-center gap-1.5">
          <CardTitle className="text-base font-semibold text-card-foreground">
            Home Energy Breakdown
          </CardTitle>
          <SectionInfoTooltip
            label="Home Energy Breakdown"
            description="Splits your monthly CO₂e into residual grid electricity, space heating fuel, seasonal AC cooling, and modeled appliances/hot water so you can see which pillar drives your footprint."
          />
        </div>
        <CardDescription>{subtitle}</CardDescription>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : !breakdown || total <= 0 ? (
          <div className="h-64 flex items-center justify-center text-sm text-muted-foreground text-center px-6">
            Enter monthly energy usage to see your breakdown across electricity,
            heating, cooling, and appliances.
          </div>
        ) : (
          <div
            className={`flex flex-col ${
              compact ? "gap-4" : "lg:flex-row items-center gap-6"
            }`}
          >
            <ChartContainer
              config={chartConfig}
              className={`mx-auto aspect-square w-full ${
                compact ? "h-48 max-w-[200px]" : "h-64 max-w-[250px]"
              }`}
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel nameKey="key" />}
                />
                <Pie
                  data={segments}
                  dataKey="value"
                  nameKey="key"
                  innerRadius={compact ? 38 : 48}
                  outerRadius={compact ? 72 : 88}
                  paddingAngle={2}
                  strokeWidth={2}
                />
              </PieChart>
            </ChartContainer>

            <div className="flex-1 w-full space-y-3">
              {segments.map((item) => {
                const entry = chartConfig[item.key as keyof typeof chartConfig];
                const swatch =
                  "color" in entry ? entry.color : "var(--primary)";
                const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : "0.0";

                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="size-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: swatch }}
                      />
                      <span className="font-medium text-card-foreground truncate">
                        {item.name}
                      </span>
                    </div>
                    <div className="font-mono text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-card-foreground">
                        {item.value.toFixed(1)} kg
                      </span>{" "}
                      <span aria-hidden="true">·</span> {pct}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CategoryBreakdown;