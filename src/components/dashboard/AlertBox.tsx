import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, X, ExternalLink } from "lucide-react";

const AlertBox = () => {
  return (
    <Card className="p-6 bg-destructive/5 border-destructive/20 border-l-4 border-l-destructive">
      <div className="flex items-start gap-4">
        <div className="p-2 bg-destructive/10 rounded-full">
          <AlertTriangle className="w-5 h-5 text-destructive" />
        </div>
        
        <div className="flex-1">
          <h4 className="font-semibold text-card-foreground mb-2">
            Emission Alert
          </h4>
          <p className="text-sm text-muted-foreground mb-4">
            Emissions up 20% this week. Review logistics costs for potential optimization opportunities.
          </p>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="text-xs">
              <ExternalLink className="w-3 h-3 mr-1" />
              Review Details
            </Button>
            <Button variant="ghost" size="sm" className="text-xs">
              Dismiss
            </Button>
          </div>
        </div>
        
        <Button variant="ghost" size="sm" className="p-1 h-auto">
          <X className="w-4 h-4 text-muted-foreground" />
        </Button>
      </div>
    </Card>
  );
};

export default AlertBox;