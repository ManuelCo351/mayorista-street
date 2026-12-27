import { ScrollProgressBar } from "@/components/ScrollProgressBar";
import { Navbar } from "@/components/Navbar";
import { HeroShowroom } from "@/components/HeroShowroom";
import { KineticTicker } from "@/components/KineticTicker";
import { FeaturedPacksSection } from "@/components/FeaturedPacksSection";
import { CatalogSection } from "@/components/CatalogSection";
import { ComboBuilderSection } from "@/components/ComboBuilderSection";
import { ProfitCalculatorSection } from "@/components/ProfitCalculatorSection";
import { ResellerProofSection } from "@/components/ResellerProofSection";
import { DispatchProcessSection } from "@/components/DispatchProcessSection";
import { FaqAndLeadSection } from "@/components/FaqAndLeadSection";
import { WholesaleDrawer } from "@/components/WholesaleDrawer";
import { FloatingOrderDock } from "@/components/FloatingOrderDock";
import { Footer } from "@/components/Footer";
import { ProductDetailModal } from "@/components/ProductDetailModal";

export default function HomePage() {
  return (
    <>
      <ScrollProgressBar />
      <Navbar />
      <main id="main-content">
        <HeroShowroom />
        <KineticTicker />
        <FeaturedPacksSection />
        <CatalogSection />
        <ComboBuilderSection />
        <ProfitCalculatorSection />
        <ResellerProofSection />
        <DispatchProcessSection />
        <FaqAndLeadSection />
      </main>
      <Footer />
      <FloatingOrderDock />
      <ProductDetailModal />
      <WholesaleDrawer />
    </>
  );
}
