import Link from "next/link";
import { Leaf, Globe, Share2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const Footer = () => {
  const footerLinks = {
    Product: ["Features", "Pricing", "API Docs", "Integrations", "Security"],
    Company: ["About Us", "Careers", "Blog", "Press", "Contact"],
    Resources: [
      "Help Center",
      "Sustainability Guide",
      "Case Studies",
      "Webinars",
      "Downloads",
    ],
    Legal: [
      "Privacy Policy",
      "Terms of Service",
      "Cookie Policy",
      "GDPR",
      "Compliance",
    ],
  };

  return (
    <footer className="bg-secondary text-white">
      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-6 py-16 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          Ready to Start Your Sustainability Journey?
        </h2>
        <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
          Join thousands of businesses reducing their carbon footprint and
          saving costs with EcoTrack
        </p>
        <Button
          variant="hero"
          size="lg"
          className="text-lg px-8 py-6"
          asChild
        >
          <Link href="/dashboard">Start Free Trial Today</Link>
        </Button>
      </div>

      <Separator className="bg-white/10" />

      {/* Links Section */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold">EcoTrack</span>
            </div>
            <p className="text-white/70 mb-6 leading-relaxed">
              AI-powered carbon footprint monitoring for sustainable business
              growth.
            </p>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="text-white/70 hover:text-white hover:bg-white/10"
                aria-label="Website"
              >
                <Globe className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-white/70 hover:text-white hover:bg-white/10"
                aria-label="Share"
              >
                <Share2 className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-white/70 hover:text-white hover:bg-white/10"
                aria-label="Email"
              >
                <Mail className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Links Columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="font-semibold mb-4 text-white">{category}</h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-white/70 hover:text-white transition-smooth text-sm"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <Separator className="bg-white/10" />

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row justify-between items-center">
        <div className="text-white/70 text-sm mb-4 md:mb-0">
          © {new Date().getFullYear()} EcoTrack. All rights reserved.
        </div>
        <div className="flex items-center gap-6 text-sm text-white/70">
          <a href="#" className="hover:text-white transition-smooth">
            Privacy
          </a>
          <a href="#" className="hover:text-white transition-smooth">
            Terms
          </a>
          <a href="#" className="hover:text-white transition-smooth">
            Cookies
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;