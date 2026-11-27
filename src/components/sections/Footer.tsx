import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-100">
      {/* Conversion CTA Block */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="max-w-xl space-y-3">
            <h2 className="text-3xl md:text-4xl font-bold text-white">
              Ready to measure your home&apos;s energy footprint?
            </h2>
            <p className="text-base md:text-lg text-slate-300 leading-relaxed">
              Start with your latest utility bill—or explore with a household
              preset—and see exactly where your carbon and energy dollars go.
            </p>
          </div>
          <div className="shrink-0">
            <Button variant="hero" size="lg" asChild>
              <Link href="/calculator">
                Launch Home Energy Calculator
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <Separator className="bg-white/10" />

      {/* Quiet Footer Navigation & Legal */}
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-sm text-slate-400">
        <div className="space-y-1">
          <Link
            href="/"
            className="font-display text-lg font-bold text-white tracking-tight"
          >
            EcoTrack
          </Link>
          <p className="text-xs text-slate-400">
            Household carbon footprint tracking · Home Energy MVP
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-sm"
        >
          <Link
            href="/calculator"
            className="text-slate-300 hover:text-white transition-colors"
          >
            Calculator
          </Link>
          <Link
            href="/dashboard"
            className="text-slate-300 hover:text-white transition-colors"
          >
            Dashboard
          </Link>
          <Link
            href="/reports"
            className="text-slate-300 hover:text-white transition-colors"
          >
            Reports
          </Link>
        </nav>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} EcoTrack. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;