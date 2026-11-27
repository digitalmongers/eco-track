import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SectionInfoTooltip } from "@/components/dashboard/SectionInfoTooltip";

interface MetricCardProps {
  title: string;
  value: string;
  unit?: string;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon?: ReactNode;
  subtitle?: string;
  infoTooltip?: string;
}

const MetricCard = ({
  title,
  value,
  unit,
  change,
  changeType = "neutral",
  icon,
  subtitle,
  infoTooltip,
}: MetricCardProps) => {
  const deltaStyles =
    changeType === "positive"
      ? "text-success"
      : changeType === "negative"
        ? "text-destructive"
        : "text-muted-foreground";

  return (
    <Card className="border border-border bg-card card-shadow transition-smooth hover:border-foreground/20 py-0">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-1">
              <p className="text-xs font-medium text-muted-foreground truncate">
                {title}
              </p>
              {infoTooltip && (
                <SectionInfoTooltip label={title} description={infoTooltip} />
              )}
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-card-foreground tabular-nums">
                {value}
              </span>
              {unit && (
                <span className="text-xs font-medium text-muted-foreground">
                  {unit}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            )}
          </div>

          {icon && (
            <div className="size-9 rounded-lg bg-accent text-accent-foreground flex items-center justify-center shrink-0">
              {icon}
            </div>
          )}
        </div>

        {change && (
          <div
            className={`mt-3 pt-3 border-t border-border/70 flex items-center gap-1.5 text-xs font-medium ${deltaStyles}`}
          >
            {changeType === "positive" && (
              <ArrowDownRight className="size-3.5 shrink-0" aria-hidden="true" />
            )}
            {changeType === "negative" && (
              <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
            )}
            {changeType === "neutral" && (
              <Minus className="size-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{change}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MetricCard;