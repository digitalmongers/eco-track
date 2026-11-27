import { Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const Testimonials = () => {
  const testimonials = [
    {
      name: "Sarah Chen",
      initials: "SC",
      role: "Sustainability Director",
      company: "GreenTech Solutions",
      image:
        "https://images.unsplash.com/photo-1494790108755-2616b612b5ac?w=80&h=80&fit=crop&crop=face",
      rating: 5,
      content:
        "EcoTrack transformed how we approach sustainability. We've reduced our carbon footprint by 35% and saved over $50,000 in energy costs in just 6 months.",
    },
    {
      name: "Michael Rodriguez",
      initials: "MR",
      role: "Operations Manager",
      company: "Urban Manufacturing Co.",
      image:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face",
      rating: 5,
      content:
        "The AI-powered insights are incredible. EcoTrack identified inefficiencies we never knew existed and helped us stay compliant with new regulations effortlessly.",
    },
    {
      name: "Emma Thompson",
      initials: "ET",
      role: "CEO",
      company: "Coastal Logistics",
      image:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&crop=face",
      rating: 5,
      content:
        "Implementation was seamless and the ROI was immediate. Our stakeholders love the detailed sustainability reports, and we're now attracting eco-conscious clients.",
    },
  ];

  return (
    <section className="py-24 bg-background" id="testimonials">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
            What Our Customers
            <span className="text-primary"> Say</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Join hundreds of businesses already making a positive impact
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card
              key={index}
              className="flex flex-col justify-between card-shadow hover:shadow-xl transition-smooth hover:-translate-y-2 bg-card border-0"
            >
              <CardContent className="pt-6">
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-5 h-5 text-amber-400 fill-current"
                    />
                  ))}
                </div>
                <p className="text-card-foreground leading-relaxed">
                  &ldquo;{testimonial.content}&rdquo;
                </p>
              </CardContent>

              <CardFooter className="pt-2">
                <div className="flex items-center">
                  <Avatar className="w-12 h-12 mr-4">
                    <AvatarImage
                      src={testimonial.image}
                      alt={testimonial.name}
                    />
                    <AvatarFallback>{testimonial.initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold text-card-foreground">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.role}, {testimonial.company}
                    </div>
                  </div>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <div className="inline-flex items-center gap-2 text-muted-foreground">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="w-5 h-5 text-amber-400 fill-current"
                />
              ))}
            </div>
            <span className="font-medium">4.9/5</span>
            <span>from 200+ reviews</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;