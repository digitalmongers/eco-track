import Image from "next/image";
import {
  Monitor,
  TrendingDown,
  Shield,
  Users,
  BarChart3,
  Leaf,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const Features = () => {
  const features = [
    {
      icon: Monitor,
      image: "/images/feature-icon-1.jpg",
      title: "Real-Time Monitoring",
      description:
        "Track your carbon emissions across all business operations with AI-powered real-time data collection and analysis.",
    },
    {
      icon: BarChart3,
      image: "/images/feature-icon-2.jpg",
      title: "Smart Analytics",
      description:
        "Get actionable insights with advanced analytics that identify cost-saving opportunities and emission reduction strategies.",
    },
    {
      icon: Shield,
      image: "/images/feature-icon-3.jpg",
      title: "Compliance Ready",
      description:
        "Stay ahead of regulations with automated compliance reporting and certification tracking for all major standards.",
    },
    {
      icon: TrendingDown,
      title: "Cost Reduction",
      description:
        "Identify inefficiencies and reduce operational costs while minimizing your environmental impact.",
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description:
        "Engage your entire team with collaborative tools and sustainability goals that drive company-wide change.",
    },
    {
      icon: Leaf,
      title: "Sustainability Goals",
      description:
        "Set, track, and achieve your sustainability targets with intelligent recommendations and progress monitoring.",
    },
  ];

  return (
    <section className="py-24 bg-surface" id="features">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
            Everything You Need to
            <span className="text-primary"> Go Green</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Comprehensive carbon footprint management tools designed
            specifically for small and medium businesses
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <Card
                key={index}
                className="p-2 card-shadow hover:shadow-xl transition-smooth hover:-translate-y-2 bg-card border-0 text-center"
              >
                <CardHeader className="items-center pb-2">
                  {feature.image ? (
                    <div className="mb-4 relative w-20 h-20">
                      <Image
                        src={feature.image}
                        alt={feature.title}
                        width={80}
                        height={80}
                        className="w-20 h-20 object-cover rounded-2xl"
                      />
                      <div className="absolute inset-0 bg-primary/10 rounded-2xl" />
                    </div>
                  ) : (
                    <div className="mb-4 w-20 h-20 bg-accent rounded-2xl flex items-center justify-center">
                      <IconComponent className="w-10 h-10 text-primary" />
                    </div>
                  )}
                  <CardTitle className="text-xl font-semibold text-card-foreground">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base text-muted-foreground leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;