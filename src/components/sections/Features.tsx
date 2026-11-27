import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Flame, Lightbulb, Snowflake, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { HOUSEHOLD_CATEGORIES } from "@/lib/home-energy/calculator";

const homeEnergyPillars = [
  {
    icon: Zap,
    title: "Electricity & Renewable Share",
    detail:
      "Enter monthly kWh from your utility bill, pick your regional grid intensity, and factor in green tariffs or rooftop solar.",
  },
  {
    icon: Flame,
    title: "Space Heating Fuels",
    detail:
      "Supports natural gas therms or cubic meters, heating oil, propane, and electric heat pumps with transparent factors.",
  },
  {
    icon: Snowflake,
    title: "Cooling Load",
    detail:
      "Models central AC, mini-split heat pumps, and window units across your active warm-weather months.",
  },
  {
    icon: Lightbulb,
    title: "Appliance Efficiency",
    detail:
      "Simulates concrete kg CO₂e and utility savings from Energy Star appliances, LEDs, smart thermostats, and cold laundry cycles.",
  },
];

const Features = () => {
  return (
    <>
      {/* Home Energy MVP Spotlight */}
      <section
        id="home-energy"
        aria-labelledby="home-energy-heading"
        className="py-24 bg-background"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-12 items-stretch">
            <FadeIn className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-4">
                <p className="text-sm font-medium text-primary">
                  MVP Focus · Home Energy
                </p>
                <h2
                  id="home-energy-heading"
                  className="text-3xl md:text-4xl font-bold text-foreground"
                >
                  Why start with Home Energy?
                </h2>
                <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                  Utility bills give your household verifiable numbers every
                  single month. Starting here builds an accurate carbon baseline
                  that connects directly to lower monthly bills.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                {homeEnergyPillars.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div key={pillar.title} className="space-y-2">
                      <div className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <Icon className="size-4" aria-hidden="true" />
                      </div>
                      <h3 className="text-base font-semibold text-foreground">
                        {pillar.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {pillar.detail}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2">
                <Button size="lg" asChild>
                  <Link href="/calculator">
                    Open Home Energy Calculator
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </FadeIn>

            <FadeIn delay={0.08} className="lg:col-span-6">
              <div className="relative h-full min-h-[360px] overflow-hidden rounded-xl border border-border bg-surface">
                <Image
                  src="/images/home-energy-editorial.jpg"
                  alt="Bright contemporary home interior with a wall-mounted smart thermostat"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      <Separator />

      {/* 4-Category Household Carbon Roadmap */}
      <section
        id="categories"
        aria-labelledby="categories-heading"
        className="py-24 bg-surface"
      >
        <div className="max-w-7xl mx-auto px-6">
          <FadeIn className="max-w-2xl mb-14 space-y-3">
            <p className="text-sm font-medium text-primary">
              Complete Household Roadmap
            </p>
            <h2
              id="categories-heading"
              className="text-3xl md:text-4xl font-bold text-foreground"
            >
              Four core categories, built methodically.
            </h2>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
              EcoTrack launches with Home Energy first and expands across
              transport, food &amp; shopping, and household waste using the same
              modular calculator architecture.
            </p>
          </FadeIn>

          <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-12 gap-6">
            {HOUSEHOLD_CATEGORIES.map((cat) => {
              const isLive = cat.status === "live";
              return (
                <StaggerItem
                  key={cat.id}
                  className={isLive ? "lg:col-span-6" : "lg:col-span-6"}
                >
                  <Card
                    className={`h-full border transition-smooth ${
                      isLive
                        ? "border-primary/40 bg-card card-shadow"
                        : "border-border bg-card/85"
                    }`}
                  >
                    <CardHeader className="space-y-2">
                      <div className="flex items-center justify-between gap-4 text-xs text-muted-foreground">
                        <span
                          className={
                            isLive
                              ? "font-semibold text-primary"
                              : "font-medium text-muted-foreground"
                          }
                        >
                          {cat.phaseLabel}
                        </span>
                        <span className="font-mono tabular-nums">
                          {cat.typicalShare}
                        </span>
                      </div>
                      <CardTitle className="text-xl text-card-foreground">
                        {cat.title}
                      </CardTitle>
                      <CardDescription className="text-sm leading-relaxed text-muted-foreground">
                        {cat.description}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <ul className="space-y-2">
                        {cat.highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm text-card-foreground"
                          >
                            <Check
                              className={`size-4 shrink-0 mt-0.5 ${
                                isLive ? "text-primary" : "text-muted-foreground"
                              }`}
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      {isLive && (
                        <div className="pt-2">
                          <Button variant="outline" size="sm" asChild>
                            <Link href="/calculator">
                              Start Measuring
                              <ArrowRight
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            </Link>
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>
    </>
  );
};

export default Features;