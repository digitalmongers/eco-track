"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Flame, Lightbulb, PieChart as PieChartIcon, BarChart3, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Label as RechartsLabel,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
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
import type { EnergyLogEntry, HomeEnergyBreakdown } from "@/lib/home-energy/types";

type BreakdownKey = "electricity" | "heating" | "appliances";
type ChartViewMode = "share" | "trend";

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
  appliances: {
    label: "Appliances",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig;

interface CarbonBreakdownChartProps {
  breakdown?: HomeEnergyBreakdown;
  entries?: EnergyLogEntry[];
  subtitle?: string;
  isLoading?: boolean;
}

const CATEGORY_META: Record<
  BreakdownKey,
  {
    label: string;
    icon: typeof Zap;
    color: string;
  }
> = {
  electricity: {
    label: "Electricity",
    icon: Zap,
    color: "var(--chart-1)",
  },
  heating: {
    label: "Heating",
    icon: Flame,
    color: "var(--chart-2)",
  },
  appliances: {
    label: "Appliances",
    icon: Lightbulb,
    color: "var(--chart-4)",
  },
};

export function CarbonBreakdownChart({
  breakdown,
  entries = [],
  subtitle = "Distribution across electricity, heating, and appliances",
  isLoading = false,
}: CarbonBreakdownChartProps) {
  const [viewMode, setViewMode] = useState<ChartViewMode>("share");
  const [activeCategory, setActiveCategory] = useState<BreakdownKey | null>(
    null
  );

  const segments = useMemo(() => {
    if (!breakdown) return [];
    const electricityCombined =
      Math.round((breakdown.electricityKg + breakdown.coolingKg) * 10) / 10;

    return [
      {
        key: "electricity" as const,
        name: "Electricity",
        value: electricityCombined,
        detail:
          breakdown.coolingKg > 0
            ? `Includes ${breakdown.coolingKg.toFixed(1)} kg AC cooling`
            : "Grid electricity usage",
        fill: "var(--color-electricity)",
      },
      {
        key: "heating" as const,
        name: "Heating",
        value: breakdown.heatingKg,
        detail: "Space heating fuel & systems",
        fill: "var(--color-heating)",
      },
      {
        key: "appliances" as const,
        name: "Appliances",
        value: breakdown.appliancesKg,
        detail: "Appliances, lighting & water heating",
        fill: "var(--color-appliances)",
      },
    ];
  }, [breakdown]);

  const totalKg = useMemo(
    () => segments.reduce((sum, item) => sum + item.value, 0),
    [segments]
  );

  const monthlySeries = useMemo(
    () =>
      entries.slice(-6).map((entry) => ({
        month: formatMonthLabel(entry.input.month),
        electricity:
          Math.round(
            (entry.result.electricityKg + entry.result.coolingKg) * 10
          ) / 10,
        heating: entry.result.heatingKg,
        appliances: entry.result.appliancesKg,
      })),
    [entries]
  );

  const canShowTrend = monthlySeries.length >= 2;
  const effectiveView: ChartViewMode =
    viewMode === "trend" && !canShowTrend ? "share" : viewMode;

  const focusedSegment = activeCategory
    ? segments.find((s) => s.key === activeCategory)
    : undefined;

  const centerPrimary = focusedSegment
    ? `${totalKg > 0 ? ((focusedSegment.value / totalKg) * 100).toFixed(1) : "0.0"}%`
    : totalKg.toFixed(1);

  const centerSecondary = focusedSegment
    ? focusedSegment.name
    : "kg CO₂e / mo";

  return (
    <Card className="border border-border bg-card card-shadow flex flex-col">
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <CardTitle className="text-base font-semibold text-card-foreground">
              Carbon Breakdown
            </CardTitle>
            <SectionInfoTooltip
              label="Carbon Breakdown"
              description="Visualizes how your home energy emissions distribute across electricity, heating, and appliances. Hover or select a category to inspect its share, or switch to Trend to compare monthly shifts."
            />
          </div>
          <CardDescription className="truncate">{subtitle}</CardDescription>
        </div>

        <div
          role="group"
          aria-label="Carbon breakdown chart view"
          className="inline-flex items-center rounded-lg border border-border bg-muted/50 p-0.5 shrink-0"
        >
          <Button
            type="button"
            variant={effectiveView === "share" ? "secondary" : "ghost"}
            size="xs"
            aria-pressed={effectiveView === "share"}
            disabled={isLoading || totalKg <= 0}
            onClick={() => setViewMode("share")}
            className="gap-1 h-7 px-2.5 text-xs"
          >
            <PieChartIcon className="size-3.5" aria-hidden="true" />
            Share
          </Button>
          <Button
            type="button"
            variant={effectiveView === "trend" ? "secondary" : "ghost"}
            size="xs"
            aria-pressed={effectiveView === "trend"}
            disabled={isLoading || !canShowTrend}
            onClick={() => setViewMode("trend")}
            className="gap-1 h-7 px-2.5 text-xs"
          >
            <BarChart3 className="size-3.5" aria-hidden="true" />
            Trend
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col justify-center">
        {isLoading ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : !breakdown || totalKg <= 0 ? (
          <div className="h-64 flex flex-col items-center justify-center gap-3 text-center px-6">
            <p className="text-sm text-muted-foreground max-w-xs">
              Log your monthly electricity, heating, and appliance usage to
              visualize your household carbon distribution.
            </p>
            <Button variant="outline" size="sm" asChild>
              <Link href="/calculator">Open Calculator</Link>
            </Button>
          </div>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            {effectiveView === "share" ? (
              <motion.div
                key="carbon-breakdown-share"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col lg:flex-row items-center gap-6"
              >
                <ChartContainer
                  config={chartConfig}
                  className="mx-auto aspect-square w-full h-60 max-w-[235px] shrink-0"
                >
                  <PieChart>
                    <ChartTooltip
                      cursor={false}
                      content={
                        <ChartTooltipContent
                          hideLabel
                          nameKey="key"
                          formatter={(val, name) => {
                            const num = Number(val ?? 0);
                            const share =
                              totalKg > 0
                                ? ((num / totalKg) * 100).toFixed(1)
                                : "0.0";
                            const cfg =
                              chartConfig[name as keyof typeof chartConfig];
                            return (
                              <div className="flex items-center justify-between gap-4 w-full">
                                <span className="text-muted-foreground">
                                  {cfg?.label ?? String(name)}
                                </span>
                                <span className="font-mono font-semibold text-foreground tabular-nums">
                                  {num.toFixed(1)} kg ({share}%)
                                </span>
                              </div>
                            );
                          }}
                        />
                      }
                    />
                    <Pie
                      data={segments}
                      dataKey="value"
                      nameKey="key"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={3}
                      strokeWidth={2}
                      onMouseEnter={(_, idx) => {
                        const seg = segments[idx];
                        if (seg) setActiveCategory(seg.key);
                      }}
                      onMouseLeave={() => setActiveCategory(null)}
                    >
                      <RechartsLabel
                        content={({ viewBox }) => {
                          if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                            return (
                              <text
                                x={viewBox.cx}
                                y={viewBox.cy}
                                textAnchor="middle"
                                dominantBaseline="middle"
                              >
                                <tspan
                                  x={viewBox.cx}
                                  y={(viewBox.cy ?? 0) - 4}
                                  className="fill-foreground text-xl font-bold font-mono tabular-nums"
                                >
                                  {centerPrimary}
                                </tspan>
                                <tspan
                                  x={viewBox.cx}
                                  y={(viewBox.cy ?? 0) + 16}
                                  className="fill-muted-foreground text-[11px]"
                                >
                                  {centerSecondary}
                                </tspan>
                              </text>
                            );
                          }
                          return null;
                        }}
                      />
                    </Pie>
                  </PieChart>
                </ChartContainer>

                <div className="flex-1 w-full space-y-3">
                  {segments.map((item) => {
                    const meta = CATEGORY_META[item.key];
                    const Icon = meta.icon;
                    const pct =
                      totalKg > 0 ? (item.value / totalKg) * 100 : 0;
                    const isFocused = activeCategory === item.key;

                    return (
                      <button
                        key={item.key}
                        type="button"
                        aria-pressed={isFocused}
                        onMouseEnter={() => setActiveCategory(item.key)}
                        onMouseLeave={() => setActiveCategory(null)}
                        onClick={() =>
                          setActiveCategory((prev) =>
                            prev === item.key ? null : item.key
                          )
                        }
                        className={`w-full text-left rounded-lg border p-3 transition-colors ${
                          isFocused
                            ? "border-primary/45 bg-accent/40"
                            : "border-border/70 bg-surface/50 hover:bg-surface"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              aria-hidden="true"
                              className="size-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: meta.color }}
                            />
                            <Icon
                              className="size-3.5 text-muted-foreground shrink-0"
                              aria-hidden="true"
                            />
                            <span className="text-sm font-medium text-card-foreground truncate">
                              {item.name}
                            </span>
                          </div>
                          <div className="font-mono text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                            <span className="font-semibold text-card-foreground">
                              {item.value.toFixed(1)} kg
                            </span>{" "}
                            <span aria-hidden="true">·</span> {pct.toFixed(1)}%
                          </div>
                        </div>

                        <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                          <motion.div
                            className="h-full rounded-full"
                            style={{ backgroundColor: meta.color }}
                            initial={false}
                            animate={{ width: `${Math.max(pct, 2)}%` }}
                            transition={{
                              duration: 0.35,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                          />
                        </div>

                        <p className="text-[11px] text-muted-foreground mt-1.5">
                          {item.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="carbon-breakdown-trend"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <ChartContainer
                  config={chartConfig}
                  className="h-64 w-full aspect-auto"
                >
                  <BarChart
                    data={monthlySeries}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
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
                      tickMargin={6}
                      width={46}
                    />
                    <ChartTooltip
                      cursor={{ fill: "var(--muted)", opacity: 0.45 }}
                      content={<ChartTooltipContent indicator="dot" />}
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Bar
                      dataKey="electricity"
                      stackId="carbon"
                      fill="var(--color-electricity)"
                      radius={[0, 0, 4, 4]}
                    />
                    <Bar
                      dataKey="heating"
                      stackId="carbon"
                      fill="var(--color-heating)"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="appliances"
                      stackId="carbon"
                      fill="var(--color-appliances)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ChartContainer>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </CardContent>
    </Card>
  );
}
