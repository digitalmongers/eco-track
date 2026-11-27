"use client";

import Link from "next/link";
import {
  DollarSign,
  Flame,
  Globe,
  Leaf,
  Plus,
  Sparkles,
  TrendingDown,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import AlertBox from "@/components/dashboard/AlertBox";
import { CarbonBreakdownChart } from "@/components/dashboard/CarbonBreakdownChart";
import { EfficiencyComparisonChart } from "@/components/dashboard/EfficiencyComparisonChart";
import EmissionsChart from "@/components/dashboard/EmissionsChart";
import { EnergyLogsTable } from "@/components/dashboard/EnergyLogsTable";
import MetricCard from "@/components/dashboard/MetricCard";
import { SectionInfoTooltip } from "@/components/dashboard/SectionInfoTooltip";
import { WorkspaceHeader } from "@/components/dashboard/WorkspaceHeader";
import {
  PageReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { useEnergyLogs, useUpdateEnergyLog } from "@/hooks/use-home-energy";
import {
  formatMonthLabel,
  HOUSEHOLD_CATEGORIES,
  REGION_FACTOR_CONFIGS,
} from "@/lib/home-energy/calculator";
import type { RegionPresetId } from "@/lib/home-energy/types";

export function DashboardClient() {
  const { data: logs = [], isLoading, isError, refetch } = useEnergyLogs();
  const updateMutation = useUpdateEnergyLog();

  const latest = logs.length > 0 ? logs[logs.length - 1] : undefined;
  const previous = logs.length > 1 ? logs[logs.length - 2] : undefined;

  const monthDelta =
    latest && previous
      ? ((latest.result.totalMonthlyKg - previous.result.totalMonthlyKg) /
          Math.max(1, previous.result.totalMonthlyKg)) *
        100
      : undefined;

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-background">
      <WorkspaceHeader
        currentPage="Dashboard"
        actions={
          <Button size="sm" asChild>
            <Link href="/calculator">
              <Plus className="size-4" aria-hidden="true" />
              Log Energy Bill
            </Link>
          </Button>
        }
      />

      <PageReveal className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
        {/* Top Heading & Electricity Grid Region Selector */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              Household Energy Dashboard
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {latest
                ? `Latest reading: ${latest.input.label} (${formatMonthLabel(latest.input.month)})`
                : "Track monthly electricity, heating, cooling, and appliance emissions."}
            </p>
          </div>

          <div className="w-full md:w-80 space-y-1.5">
            <div className="flex items-center gap-1">
              <Label
                htmlFor="dashboard-grid-region"
                className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"
              >
                <Globe className="size-3.5 text-primary" aria-hidden="true" />
                Electricity Grid Region
              </Label>
              <SectionInfoTooltip
                label="Electricity Grid Region"
                description="Sets the regional grid carbon intensity (g CO₂e/kWh), typical electricity rate, and household benchmark used to calculate emissions and bill estimates for your latest reading."
              />
            </div>
            <Select
              value={latest?.input.regionPreset ?? "us_average"}
              disabled={!latest || isLoading || updateMutation.isPending}
              onValueChange={(val) => {
                if (!latest) return;
                const preset = val as RegionPresetId;
                updateMutation.mutate({
                  id: latest.id,
                  input: {
                    ...latest.input,
                    regionPreset: preset,
                    customGridIntensity:
                      preset === "custom"
                        ? latest.input.customGridIntensity
                        : REGION_FACTOR_CONFIGS[preset].gridIntensityGPerKwh,
                  },
                });
              }}
            >
              <SelectTrigger
                id="dashboard-grid-region"
                className="h-9 w-full bg-card"
              >
                <SelectValue placeholder="Select grid region" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(REGION_FACTOR_CONFIGS).map((region) => (
                  <SelectItem key={region.id} value={region.id}>
                    {region.label} ({region.gridIntensityGPerKwh} g CO₂e/kWh)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Error Recovery State */}
        {isError && (
          <Card className="border border-destructive/40 bg-destructive/5">
            <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-card-foreground">
                  Unable to load your household energy logs
                </p>
                <p className="text-xs text-muted-foreground">
                  Check your connection or retry fetching your saved readings.
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                Retry
              </Button>
            </CardContent>
          </Card>
        )}

        {/* KPI Row */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StaggerItem>
              <MetricCard
                title="Latest Monthly CO₂e"
                infoTooltip="Total monthly greenhouse gas emissions from your most recent utility reading across electricity, heating, cooling, and appliances, along with its annualized footprint."
                value={latest ? latest.result.totalMonthlyKg.toFixed(1) : "—"}
                unit={latest ? "kg" : undefined}
                subtitle={
                  latest
                    ? `${latest.result.annualizedTonnes.toFixed(2)} tonnes/yr annualized`
                    : "No bill logged yet"
                }
                change={
                  monthDelta !== undefined
                    ? `${monthDelta >= 0 ? "+" : ""}${monthDelta.toFixed(1)}% vs prior month`
                    : latest
                      ? `${latest.result.baselineDeltaPercent > 0 ? "+" : ""}${latest.result.baselineDeltaPercent}% vs regional avg`
                      : "Log your first bill"
                }
                changeType={
                  monthDelta !== undefined
                    ? monthDelta <= 0
                      ? "positive"
                      : "negative"
                    : "neutral"
                }
                icon={<Flame className="size-4" aria-hidden="true" />}
              />
            </StaggerItem>

            <StaggerItem>
              <MetricCard
                title="Electricity & Cooling"
                infoTooltip="Combined monthly CO₂e from grid electricity and air conditioning load, scaled by your selected grid region intensity and renewable energy percentage."
                value={
                  latest
                    ? (
                        latest.result.electricityKg + latest.result.coolingKg
                      ).toFixed(1)
                    : "—"
                }
                unit={latest ? "kg" : undefined}
                subtitle={
                  latest
                    ? `${latest.input.monthlyElectricityKwh.toLocaleString()} kWh billed`
                    : "Awaiting kWh entry"
                }
                change={
                  latest
                    ? `${latest.input.renewablePercent}% renewable share`
                    : "Set renewable %"
                }
                changeType={
                  latest && latest.input.renewablePercent >= 25
                    ? "positive"
                    : "neutral"
                }
                icon={<Zap className="size-4" aria-hidden="true" />}
              />
            </StaggerItem>

            <StaggerItem>
              <MetricCard
                title="Estimated Energy Bill"
                infoTooltip="Estimated monthly utility cost derived from your electricity usage, heating fuel consumption, and regional tariff rates, plus estimated annual savings from upgrades."
                value={
                  latest
                    ? `$${latest.result.estimatedMonthlyCostUsd.toLocaleString()}`
                    : "—"
                }
                subtitle={
                  latest
                    ? `${latest.input.householdSize} household occupant${latest.input.householdSize > 1 ? "s" : ""}`
                    : "Utility cost estimate"
                }
                change={
                  latest
                    ? `Up to $${latest.result.potentialAnnualCostSavedUsd}/yr savable`
                    : "Run calculator for savings"
                }
                changeType={
                  latest && latest.result.potentialAnnualCostSavedUsd > 0
                    ? "positive"
                    : "neutral"
                }
                icon={<DollarSign className="size-4" aria-hidden="true" />}
              />
            </StaggerItem>

            <StaggerItem>
              <MetricCard
                title="Reduction Potential"
                infoTooltip="Projected annual CO₂e reduction achievable by adopting the personalized home efficiency upgrades recommended for your current profile."
                value={
                  latest
                    ? `-${latest.result.potentialAnnualSavingsKg.toLocaleString()}`
                    : "—"
                }
                unit={latest ? "kg/yr" : undefined}
                subtitle={
                  latest
                    ? `Target: ${latest.result.optimizedAnnualTonnes.toFixed(2)} t CO₂e/yr`
                    : "Simulated efficiency impact"
                }
                change={
                  latest
                    ? `${latest.result.recommendations.length} tailored action${latest.result.recommendations.length === 1 ? "" : "s"}`
                    : "Personalize upgrades"
                }
                changeType="positive"
                icon={<TrendingDown className="size-4" aria-hidden="true" />}
              />
            </StaggerItem>
          </StaggerContainer>
        )}

        {/* Dynamic Insight Banner */}
        <AlertBox latestEntry={latest} previousEntry={previous} />

        {/* Primary shadcn Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          <EmissionsChart entries={logs} isLoading={isLoading} />
          <CarbonBreakdownChart
            breakdown={latest?.result}
            entries={logs}
            subtitle={
              latest
                ? `Electricity, heating & appliances · ${formatMonthLabel(latest.input.month)}`
                : "Distribution across electricity, heating, and appliances"
            }
            isLoading={isLoading}
          />
        </div>

        {/* Secondary Row: Efficiency Simulator Chart + 4-Category Roadmap Hub */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5">
            <EfficiencyComparisonChart
              breakdown={latest?.result}
              isLoading={isLoading}
            />
          </div>

          <Card className="lg:col-span-7 border border-border bg-card card-shadow">
            <CardHeader>
              <div className="flex items-center gap-1.5">
                <CardTitle className="text-base font-semibold text-card-foreground">
                  Household Footprint Categories
                </CardTitle>
                <SectionInfoTooltip
                  label="Household Footprint Categories"
                  description="Overview of the four household carbon domains in EcoTrack. Home Energy is active now; Transport, Food & Shopping, and Waste & Recycling are planned modules that plug into this workspace."
                />
              </div>
              <CardDescription>
                Home Energy is active now; remaining household categories plug
                into this same workspace
              </CardDescription>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-4">
              {HOUSEHOLD_CATEGORIES.map((category) => {
                const isLive = category.status === "live";
                return (
                  <div
                    key={category.id}
                    className={`rounded-lg border p-4 space-y-2 ${
                      isLive
                        ? "border-primary/40 bg-accent/35"
                        : "border-border bg-surface/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className={
                          isLive
                            ? "font-semibold text-primary inline-flex items-center gap-1"
                            : "font-medium text-muted-foreground inline-flex items-center gap-1"
                        }
                      >
                        {isLive ? (
                          <Leaf className="size-3.5" aria-hidden="true" />
                        ) : (
                          <Sparkles className="size-3.5" aria-hidden="true" />
                        )}
                        {category.phaseLabel}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        {category.typicalShare.split(" ")[0]}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-card-foreground">
                      {category.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {category.description}
                    </p>
                    {isLive && (
                      <div className="pt-1">
                        <Button variant="outline" size="xs" asChild>
                          <Link href="/calculator">Open Calculator</Link>
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Interactive Monthly History Table */}
        <EnergyLogsTable entries={logs} isLoading={isLoading} />
      </PageReveal>
    </div>
  );
}
