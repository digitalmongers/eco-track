"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, X } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { SectionInfoTooltip } from "@/components/dashboard/SectionInfoTooltip";
import type { EnergyLogEntry } from "@/lib/home-energy/types";

interface AlertBoxProps {
  latestEntry?: EnergyLogEntry;
  previousEntry?: EnergyLogEntry;
}

const AlertBox = ({ latestEntry, previousEntry }: AlertBoxProps) => {
  const [dismissedId, setDismissedId] = useState<string | null>(null);

  if (!latestEntry || dismissedId === latestEntry.id) {
    return null;
  }

  const deltaPercent = previousEntry
    ? ((latestEntry.result.totalMonthlyKg - previousEntry.result.totalMonthlyKg) /
        Math.max(1, previousEntry.result.totalMonthlyKg)) *
      100
    : latestEntry.result.baselineDeltaPercent;

  const isElevated = deltaPercent > 8;
  const topRecommendation = latestEntry.result.recommendations[0];

  return (
    <Alert
      variant={isElevated ? "destructive" : "default"}
      className={
        isElevated
          ? "border border-destructive/30 bg-destructive/5 text-card-foreground p-5"
          : "border border-primary/30 bg-accent/50 text-card-foreground p-5"
      }
    >
      <div className="col-span-2 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div
            className={`size-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
              isElevated
                ? "bg-destructive/12 text-destructive"
                : "bg-primary/12 text-primary"
            }`}
          >
            {isElevated ? (
              <AlertTriangle className="size-4" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="size-4" aria-hidden="true" />
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <AlertTitle className="text-sm font-semibold text-card-foreground">
                {isElevated
                  ? `Usage Alert: Monthly emissions rose ${Math.round(deltaPercent)}%`
                  : `On Track: Your home energy footprint is ${
                      latestEntry.result.baselineDeltaPercent <= 0
                        ? `${Math.abs(Math.round(latestEntry.result.baselineDeltaPercent))}% below`
                        : "tracking close to"
                    } the regional household baseline`}
              </AlertTitle>
              <SectionInfoTooltip
                label="Household Usage Insight"
                description="Automatically compares your latest energy reading against your previous month and regional average, highlighting the highest-impact upgrade to lower emissions and bills."
              />
            </div>
            <AlertDescription className="text-sm text-muted-foreground leading-relaxed">
              {topRecommendation
                ? `Top next step: ${topRecommendation.title} could save roughly ${topRecommendation.annualKgSaved.toLocaleString()} kg CO₂e and $${topRecommendation.annualCostSavedUsd}/yr.`
                : "Your home energy profile is highly optimized. Keep logging monthly bills to track seasonal changes."}
            </AlertDescription>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 sm:ml-4">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/calculator?edit=${encodeURIComponent(latestEntry.id)}`}>
              Simulate Upgrades
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Dismiss insight banner"
            onClick={() => setDismissedId(latestEntry.id)}
          >
            <X className="size-4 text-muted-foreground" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </Alert>
  );
};

export default AlertBox;