import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Templates from "./components/Templates";
import HowItWorks from "./components/HowItWorks";
import SupportSection from "./components/SupportSection";
import FAQ from "./components/FAQ";
import CTA from "./components/CTA";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <main className="overflow-x-hidden w-full relative">
      <Navbar />
      <Hero />
      <Templates />
      <HowItWorks />
      <CTA />
      <FAQ />
      <SupportSection />
      <Footer />
    </main>
  );
}
