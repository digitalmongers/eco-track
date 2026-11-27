"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

const Hero = () => {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative min-h-[84vh] flex items-center overflow-hidden bg-slate-950"
    >
      {/* Background Architectural Photograph */}
      <Image
        src="/images/household-solar-hero.jpg"
        alt="Modern family home equipped with sleek rooftop solar panels at dawn"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />

      {/* Measured WCAG AAA Contrast Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-950/45"
      />

      {/* Hero Foreground Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 w-full">
        <motion.div
          initial={{ opacity: 1, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
          className="max-w-2xl"
        >
          <p className="text-sm font-medium text-emerald-300 mb-4 tracking-normal">
            Household Carbon Footprint Calculator · Starting with Home Energy
          </p>

          <h1
            id="hero-heading"
            className="font-display font-bold text-white leading-[1.1] tracking-tight mb-6"
            style={{ fontSize: "clamp(2.35rem, 4.6vw, 4rem)" }}
          >
            Measure your home&apos;s energy footprint down to the bill.
          </h1>

          <p className="text-lg md:text-xl text-slate-200 leading-relaxed mb-9 max-w-xl">
            Turn monthly electricity, heating, cooling, and appliance habits
            into accurate CO₂e metrics, clear cost-saving upgrades, and monthly
            progress charts—built for individuals and households.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Button variant="hero" size="lg" asChild>
              <Link href="/calculator">
                Calculate Home Energy
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button variant="hero-outline" size="lg" asChild>
              <Link href="/dashboard">Explore Live Dashboard</Link>
            </Button>
          </div>

          <p className="mt-8 text-sm text-slate-300">
            Free for households{" "}
            <span aria-hidden="true" className="mx-1.5 text-slate-500">
              ·
            </span>
            US EPA, EU, UK &amp; UAE emission factors{" "}
            <span aria-hidden="true" className="mx-1.5 text-slate-500">
              ·
            </span>
            Instant breakdown in under 2 minutes
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;