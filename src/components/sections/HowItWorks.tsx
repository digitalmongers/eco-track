import { Upload, Brain, TrendingUp, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const HowItWorks = () => {
  const steps = [
    {
      icon: Upload,
      step: "01",
      title: "Connect Your Data",
      description:
        "Integrate with your existing systems and upload energy consumption, transportation, and operational data.",
    },
    {
      icon: Brain,
      step: "02",
      title: "AI Analysis",
      description:
        "Our AI engine analyzes your data patterns and identifies carbon emission sources across your business operations.",
    },
    {
      icon: TrendingUp,
      step: "03",
      title: "Get Insights",
      description:
        "Receive detailed reports with actionable recommendations to reduce emissions and save costs.",
    },
    {
      icon: CheckCircle,
      step: "04",
      title: "Track Progress",
      description:
        "Monitor your improvements in real-time and generate compliance reports for stakeholders and regulators.",
    },
  ];

  return (
    <section className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
            How EcoTrack
            <span className="text-primary"> Works</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Get started in minutes with our simple 4-step process
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <Card
                key={index}
                className="pt-8 pb-4 text-center card-shadow hover:shadow-xl transition-smooth hover:-translate-y-2 bg-card border-0 relative overflow-visible"
              >
                {/* Step Number */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg p-0">
                    {step.step}
                  </Badge>
                </div>

                <CardHeader className="items-center pb-2">
                  <div className="mb-4 w-16 h-16 bg-accent rounded-2xl flex items-center justify-center">
                    <IconComponent className="w-8 h-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl font-semibold text-card-foreground">
                    {step.title}
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  <CardDescription className="text-base text-muted-foreground leading-relaxed">
                    {step.description}
                  </CardDescription>
                </CardContent>

                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-0.5 bg-border -translate-y-1/2" />
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;