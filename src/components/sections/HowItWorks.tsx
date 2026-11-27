import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

const steps = [
  {
    number: "01.",
    title: "Select Region & Utility Bill",
    description:
      "Pick your regional electricity grid preset—or enter a custom g CO₂e/kWh factor—and add your monthly kWh and renewable tariff share.",
  },
  {
    number: "02.",
    title: "Add Heating & Cooling",
    description:
      "Include natural gas, oil, propane, or heat pump usage alongside your typical summer cooling hours.",
  },
  {
    number: "03.",
    title: "Profile Your Appliances",
    description:
      "Toggle Energy Star appliances, LEDs, smart thermostat schedules, and cold-water wash habits to see instant emissions reductions.",
  },
  {
    number: "04.",
    title: "Track Monthly Progress",
    description:
      "Save each billing cycle to your household dashboard, compare against regional averages, and export CSV summaries anytime.",
  },
];

const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="py-24 bg-background"
    >
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="max-w-2xl mb-14 space-y-3">
          <p className="text-sm font-medium text-primary">Workflow</p>
          <h2
            id="how-it-works-heading"
            className="text-3xl md:text-4xl font-bold text-foreground"
          >
            From utility bill to action plan in four steps.
          </h2>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
            No complex meters or hardware required—everything starts with the
            figures already printed on your monthly energy statement.
          </p>
        </FadeIn>

        <StaggerContainer className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step) => (
            <StaggerItem key={step.number}>
              <Card className="h-full border border-border bg-card card-shadow">
                <CardHeader className="space-y-3">
                  <span className="font-mono text-sm font-semibold text-primary tabular-nums">
                    {step.number}
                  </span>
                  <CardTitle className="text-lg text-card-foreground">
                    {step.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
};

export default HowItWorks;