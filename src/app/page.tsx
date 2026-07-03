// =============================================
// HOMEPAGE - Equivalent to index.html
// =============================================
// This is the main entry point of your website.
// When a user visits your domain (e.g., https://yourwebsite.com),
// this page is what they will see first!
// =============================================

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import Stats from "@/components/Stats";
import Testimonials from "@/components/Testimonials";
import Faq from "@/components/Faq";
import Cta from "@/components/Cta";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <Stats />
      <Testimonials />
      <Faq />
      <Cta />
      <Footer />
    </div>
  );
}
