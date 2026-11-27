"use client";

import { useState } from "react";
import { AlertTriangle, X, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

const AlertBox = () => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <Alert
      variant="destructive"
      className="p-6 bg-destructive/5 border-destructive/20 border-l-4 border-l-destructive text-card-foreground"
    >
      <div className="flex items-start gap-4 w-full col-span-2">
        <div className="p-2 bg-destructive/10 rounded-full shrink-0">
          <AlertTriangle className="w-5 h-5 text-destructive" />
        </div>

        <div className="flex-1">
          <AlertTitle className="font-semibold text-card-foreground mb-2">
            Emission Alert
          </AlertTitle>
          <AlertDescription className="text-sm text-muted-foreground mb-4">
            Emissions up 20% this week. Review logistics costs for potential
            optimization opportunities.
          </AlertDescription>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() =>
                toast.info(
                  "Logistics emissions rose 20% this week across regional freight routes."
                )
              }
            >
              <ExternalLink className="w-3 h-3" />
              Review Details
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs"
              onClick={() => setDismissed(true)}
            >
              Dismiss
            </Button>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0"
          aria-label="Dismiss emission alert"
          onClick={() => setDismissed(true)}
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </Button>
      </div>
    </Alert>
  );
};

export default AlertBox;