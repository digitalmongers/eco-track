import Link from "next/link";
import { Button } from "@/components/ui/button";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/eco-hero-bg.jpg')" }}
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 hero-gradient opacity-80" />

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 text-center text-white">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
          Track Your Carbon.
          <br />
          <span className="text-eco-green-light">Save Your Costs.</span>
          <br />
          Stay Compliant.
        </h1>

        <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto text-white/90 leading-relaxed">
          EcoTrack&apos;s AI-powered platform helps SMBs monitor, analyze, and
          reduce their carbon footprint while ensuring regulatory compliance and
          cost savings.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            variant="hero"
            size="lg"
            className="text-lg px-8 py-6"
            asChild
          >
            <Link href="/dashboard">Start Free Trial</Link>
          </Button>
          <Button
            variant="hero-outline"
            size="lg"
            className="text-lg px-8 py-6"
            asChild
          >
            <a href="#features">Watch Demo</a>
          </Button>
        </div>

        <div className="mt-12 text-sm text-white/70">
          No credit card required • 14-day free trial • Cancel anytime
        </div>
      </div>

      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-16 h-16 bg-eco-green/20 rounded-full animate-pulse" />
      <div className="absolute bottom-32 right-20 w-12 h-12 bg-white/10 rounded-full animate-bounce" />
      <div className="absolute top-1/3 right-10 w-8 h-8 bg-eco-green-light/30 rounded-full animate-pulse delay-1000" />
    </section>
  );
};

export default Hero;