import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface MetricCardProps {
  title: string;
  value: string;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon?: ReactNode;
  subtitle?: string;
}

const MetricCard = ({
  title,
  value,
  change,
  changeType = "neutral",
  icon,
  subtitle,
}: MetricCardProps) => {
  const getChangeVariant = (): "default" | "destructive" | "secondary" => {
    switch (changeType) {
      case "positive":
        return "default";
      case "negative":
        return "destructive";
      default:
        return "secondary";
    }
  };

  return (
    <Card className="card-shadow hover:shadow-lg transition-smooth bg-card border-0 py-0">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground mb-1">
              {title}
            </p>
            <p className="text-3xl font-bold text-card-foreground mb-1">
              {value}
            </p>
            {subtitle && (
              <p className="text-xs text-muted-foreground mb-2">{subtitle}</p>
            )}
            {change && (
              <Badge
                variant={getChangeVariant()}
                className={
                  changeType === "positive"
                    ? "bg-success/15 text-success hover:bg-success/20 border-0 font-medium"
                    : changeType === "negative"
                      ? "bg-destructive/10 text-destructive hover:bg-destructive/15 border-0 font-medium"
                      : "font-medium"
                }
              >
                {change}
              </Badge>
            )}
          </div>
          {icon && (
            <div className="ml-4 p-2 bg-accent rounded-lg">{icon}</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default MetricCard;