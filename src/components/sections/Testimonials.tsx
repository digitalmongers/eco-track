import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

const householdStories = [
  {
    name: "Hannah Patel",
    initials: "HP",
    household: "3-Bed Townhouse · Portland, OR",
    outcome: "-1.4 tonnes CO₂e / yr · $380 saved",
    avatar: "/images/avatar-homeowner-1.jpg",
    quote:
      "Seeing heating gas separated from everyday electricity made it obvious where our winter footprint came from. Adding a smart thermostat and shifting to a community solar tariff paid back in the first season.",
  },
  {
    name: "David Kowalski",
    initials: "DK",
    household: "2-Bed Apartment · Chicago, IL",
    outcome: "-620 kg CO₂e / yr · $215 saved",
    avatar: "/images/avatar-homeowner-2.jpg",
    quote:
      "As a renter I assumed I couldn't cut home emissions much. Logging monthly kWh showed our window AC and hot-water laundry cycles accounted for nearly half our bill—small changes cut our footprint by 24%.",
  },
  {
    name: "Claire Lindqvist",
    initials: "CL",
    household: "Family Home (4 occupants) · Austin, TX",
    outcome: "-2.1 tonnes CO₂e / yr · $540 saved",
    avatar: "/images/avatar-homeowner-3.jpg",
    quote:
      "Tracking summer cooling months side-by-side gave our whole family a clear monthly target. The what-if appliance breakdown convinced us to prioritize a heat pump water heater over cosmetic renovations.",
  },
];

const Testimonials = () => {
  return (
    <section
      id="stories"
      aria-labelledby="stories-heading"
      className="py-24 bg-surface"
    >
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="max-w-2xl mb-14 space-y-3">
          <p className="text-sm font-medium text-primary">Household Impact</p>
          <h2
            id="stories-heading"
            className="text-3xl md:text-4xl font-bold text-foreground"
          >
            Real reductions from everyday utility bills.
          </h2>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
            Renters and homeowners use EcoTrack to pinpoint high-draw habits and
            verify the savings month over month.
          </p>
        </FadeIn>

        <StaggerContainer className="grid md:grid-cols-3 gap-6">
          {householdStories.map((story) => (
            <StaggerItem key={story.name}>
              <Card className="h-full flex flex-col justify-between border border-border bg-card card-shadow">
                <CardContent className="pt-6 space-y-4">
                  <p className="font-mono text-xs font-semibold text-primary tabular-nums">
                    {story.outcome}
                  </p>
                  <p className="text-sm md:text-base text-card-foreground leading-relaxed">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                </CardContent>

                <div className="px-6">
                  <Separator />
                </div>

                <CardFooter className="pt-4 pb-6">
                  <div className="flex items-center gap-3.5">
                    <Avatar className="size-11 border border-border">
                      <AvatarImage src={story.avatar} alt={story.name} />
                      <AvatarFallback>{story.initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-sm font-semibold text-card-foreground">
                        {story.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {story.household}
                      </div>
                    </div>
                  </div>
                </CardFooter>
              </Card>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
};

export default Testimonials;