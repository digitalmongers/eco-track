"use client";

import { Info } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface SectionInfoTooltipProps {
  label: string;
  description: string;
  side?: "top" | "right" | "bottom" | "left";
  className?: string;
}

export function SectionInfoTooltip({
  label,
  description,
  side = "top",
  className,
}: SectionInfoTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`More information about ${label}`}
          className={cn(
            "inline-flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0",
            className
          )}
        >
          <Info className="size-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent
        side={side}
        sideOffset={6}
        className="w-fit max-w-[220px] sm:max-w-[240px] text-wrap text-left leading-snug py-1.5 px-2.5"
      >
        {description}
      </TooltipContent>
    </Tooltip>
  );
}
