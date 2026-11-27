"use client";

import Link from "next/link";
import {
  ArrowRight,
  Download,
  FileText,
  Plus,
  Printer,
  TrendingDown,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import CategoryBreakdown from "@/components/dashboard/CategoryBreakdown";
import { EfficiencyComparisonChart } from "@/components/dashboard/EfficiencyComparisonChart";
import { SectionInfoTooltip } from "@/components/dashboard/SectionInfoTooltip";
import { WorkspaceHeader } from "@/components/dashboard/WorkspaceHeader";
import { PageReveal } from "@/components/motion/MotionPrimitives";
import { useEnergyLogs } from "@/hooks/use-home-energy";
import {
  exportLogsToCsv,
  formatMonthLabel,
  REGION_FACTOR_CONFIGS,
} from "@/lib/home-energy/calculator";

export function ReportsClient() {
  const { data: logs = [], isLoading } = useEnergyLogs();
  const latest = logs.length > 0 ? logs[logs.length - 1] : undefined;

  const avgMonthlyKg =
    logs.length > 0
      ? logs.reduce((sum, e) => sum + e.result.totalMonthlyKg, 0) / logs.length
      : 0;
  const avgMonthlyCost =
    logs.length > 0
      ? Math.round(
          logs.reduce((sum, e) => sum + e.result.estimatedMonthlyCostUsd, 0) /
            logs.length
        )
      : 0;

  const handleDownloadCsv = () => {
    if (logs.length === 0) return;
    const csv = exportLogsToCsv(logs);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ecotrack-household-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Household Home Energy report downloaded as CSV.");
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-background">
      <WorkspaceHeader
        currentPage="Reports & Export"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              disabled={isLoading || logs.length === 0}
            >
              <Printer className="size-3.5" aria-hidden="true" />
              Print Summary
            </Button>
            <Button
              size="sm"
              onClick={handleDownloadCsv}
              disabled={isLoading || logs.length === 0}
            >
              <Download className="size-3.5" aria-hidden="true" />
              Export CSV
            </Button>
          </div>
        }
      />

      <PageReveal className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            Household Home Energy Report
          </h1>
          <p className="text-sm text-muted-foreground">
            Consolidated summary of your logged bills, carbon drivers, and
            ranked efficiency upgrades.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-44 w-full rounded-xl" />
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
        ) : !latest ? (
          <Card className="border border-dashed border-border bg-card">
            <CardContent className="py-14 px-6 text-center space-y-4">
              <div className="mx-auto size-12 rounded-xl bg-accent text-accent-foreground flex items-center justify-center">
                <FileText className="size-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-card-foreground">
                  No data available for reporting yet
                </h2>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Log at least one monthly home energy bill to generate your
                  personalized carbon summary and ranked savings plan.
                </p>
              </div>
              <Button asChild>
                <Link href="/calculator">
                  <Plus className="size-4" aria-hidden="true" />
                  Log Your First Energy Bill
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Executive Household Summary Card */}
            <Card className="border border-border bg-card card-shadow">
              <CardHeader>
                <CardTitle className="text-base">
                  Summary Across {logs.length} Logged Month
                  {logs.length === 1 ? "" : "s"}
                </CardTitle>
                <CardDescription>
                  Region preset:{" "}
                  {REGION_FACTOR_CONFIGS[latest.input.regionPreset].label}{" "}
                  <span aria-hidden="true">·</span> Latest billing cycle:{" "}
                  {formatMonthLabel(latest.input.month)}
                </CardDescription>
              </CardHeader>
              <CardContent className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Average Monthly Footprint
                  </p>
                  <p className="font-mono text-2xl font-bold text-card-foreground tabular-nums">
                    {avgMonthlyKg.toFixed(1)} kg
                  </p>
                  <p className="text-xs text-muted-foreground">CO₂e / month</p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1">
                    <p className="text-xs text-muted-foreground">
                      Projected Annual Footprint
                    </p>
                    <SectionInfoTooltip
                      label="Projected Annual Footprint"
                      description="Extrapolates your average monthly CO₂e across 12 months (in metric tonnes) and divides by your household occupants to show the per-person annual benchmark."
                    />
                  </div>
                  <p className="font-mono text-2xl font-bold text-card-foreground tabular-nums">
                    {((avgMonthlyKg * 12) / 1000).toFixed(2)} t
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {latest.result.perPersonAnnualTonnes.toFixed(2)} t per
                    person
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Average Est. Utility Spend
                  </p>
                  <p className="font-mono text-2xl font-bold text-card-foreground tabular-nums">
                    ${avgMonthlyCost.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">per month</p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1">
                    <p className="text-xs text-muted-foreground">
                      Achievable Annual Reduction
                    </p>
                    <SectionInfoTooltip
                      label="Achievable Annual Reduction"
                      description="Estimated yearly CO₂e and utility savings if you implement the highest-impact upgrades not yet enabled in your latest home profile."
                    />
                  </div>
                  <p className="font-mono text-2xl font-bold text-primary tabular-nums">
                    -{latest.result.potentialAnnualSavingsKg.toLocaleString()}{" "}
                    kg
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Est. ${latest.result.potentialAnnualCostSavedUsd}/yr saved
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Visual Charts */}
            <div className="grid lg:grid-cols-2 gap-6">
              <CategoryBreakdown
                breakdown={latest.result}
                subtitle={`Latest reading breakdown · ${latest.input.label}`}
              />
              <EfficiencyComparisonChart breakdown={latest.result} />
            </div>

            {/* Ranked Action Plan */}
            <Card className="border border-border bg-card card-shadow">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1.5">
                    <CardTitle className="text-base">
                      Ranked Home Energy Reduction Plan
                    </CardTitle>
                    <SectionInfoTooltip
                      label="Ranked Home Energy Reduction Plan"
                      description="Ordered from largest to smallest estimated annual CO₂e savings using your latest electricity usage, regional grid intensity, heating source, and active efficiency profile."
                    />
                  </div>
                  <CardDescription>
                    Highest-impact upgrades based on your latest utility profile
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link
                    href={`/calculator?edit=${encodeURIComponent(latest.id)}`}
                  >
                    Adjust Assumptions
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              </CardHeader>

              <CardContent>
                {latest.result.recommendations.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">
                    Your household already has every efficiency measure enabled.
                    Great work!
                  </p>
                ) : (
                  <div className="divide-y divide-border">
                    {latest.result.recommendations.map((rec, index) => (
                      <div
                        key={rec.id}
                        className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-1 max-w-2xl">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-mono font-semibold text-primary tabular-nums">
                              0{index + 1}.
                            </span>
                            <span>{rec.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{rec.effort}</span>
                          </div>
                          <h3 className="text-sm font-semibold text-card-foreground">
                            {rec.title}
                          </h3>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {rec.description}
                          </p>
                        </div>

                        <div className="shrink-0 sm:text-right space-y-0.5">
                          <p className="font-mono text-sm font-semibold text-primary tabular-nums inline-flex items-center gap-1">
                            <TrendingDown
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            -{rec.annualKgSaved.toLocaleString()} kg/yr
                          </p>
                          <p className="font-mono text-xs text-muted-foreground tabular-nums">
                            Est. ${rec.annualCostSavedUsd.toLocaleString()}/yr
                            saved
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <Separator className="mt-6 mb-4" />
                <p className="text-xs text-muted-foreground">
                  Calculations are estimates based on standard residential
                  emission factors (US EPA / EU EEA / UK DEFRA / UAE MOCCAE-DEWA)
                  and user-entered utility figures.
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </PageReveal>
    </div>
  );
}
