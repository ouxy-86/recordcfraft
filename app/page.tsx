import { LandingNav } from "@/components/landing/nav";
import { Hero } from "@/components/landing/hero";
import { Product } from "@/components/landing/product";
import { Features } from "@/components/landing/features";
import { Workflow } from "@/components/landing/workflow";
import { CallToAction, Footer, Resources } from "@/components/landing/closing";
import { BackToTop } from "@/components/landing/back-to-top";

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-background">
      <LandingNav />
      <main id="konten">
        <Hero />
        <Product />
        <Features />
        <Workflow />
        <Resources />
        <CallToAction />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}
