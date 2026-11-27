import Link from "next/link";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const plans = [
  {
    name: "Starter",
    price: "$49",
    period: "/month",
    description: "Essential carbon tracking for small teams getting started.",
    featured: false,
    features: [
      "Up to 3 business locations",
      "Monthly CO₂ emissions dashboard",
      "Standard PDF compliance exports",
      "Email support",
    ],
  },
  {
    name: "Growth",
    price: "$149",
    period: "/month",
    description: "AI-powered insights and automated compliance for growing SMBs.",
    featured: true,
    features: [
      "Unlimited locations & departments",
      "Real-time emissions monitoring",
      "Automated emission anomaly alerts",
      "Audit-ready ESG & GHG reports",
      "Priority onboarding & support",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "Tailored sustainability governance for complex supply chains.",
    featured: false,
    features: [
      "Dedicated sustainability advisor",
      "Scope 1, 2 & 3 supply chain tracking",
      "Custom ERP & utility integrations",
      "SLA & dedicated security review",
    ],
  },
];

const Pricing = () => {
  return (
    <section className="py-24 bg-surface" id="pricing">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
            Simple, Transparent
            <span className="text-primary"> Pricing</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Choose the plan that fits your organization&apos;s sustainability
            goals
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={`flex flex-col card-shadow transition-smooth hover:-translate-y-2 bg-card ${
                plan.featured
                  ? "border-2 border-primary eco-shadow"
                  : "border-0"
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  {plan.featured && <Badge>Most Popular</Badge>}
                </div>
                <CardDescription className="text-base">
                  {plan.description}
                </CardDescription>
                <div className="pt-4">
                  <span className="text-4xl font-bold text-card-foreground">
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-muted-foreground">{plan.period}</span>
                  )}
                </div>
              </CardHeader>

              <Separator />

              <CardContent className="flex-1 pt-6">
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm text-card-foreground"
                    >
                      <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  className="w-full"
                  variant={plan.featured ? "default" : "outline"}
                  size="lg"
                  asChild
                >
                  <Link href="/dashboard">
                    {plan.price === "Custom"
                      ? "Contact Sales"
                      : "Start Free Trial"}
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;