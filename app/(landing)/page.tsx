import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Templates from "./components/Templates";
import Stats from "./components/Stats";
import Features from "./components/Features";
import HowItWorks from "./components/HowItWorks";
import Testimonials from "./components/Testimonials";
import SupportSection from "./components/SupportSection";
import FAQ from "./components/FAQ";
import CTA from "./components/CTA";
import PricingAdvertisement from "./components/PricingAdvertisement";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <main className="overflow-x-hidden w-full relative">
      <Navbar />
      <Hero />
      <Templates />
      <Stats />
      <Features />
      <HowItWorks />
      <Testimonials />
      <CTA />
      <PricingAdvertisement />
      <FAQ />
      <SupportSection />
      <Footer />
    </main>
  );
}
