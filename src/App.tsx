import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ScrollToTop } from "@/components/ScrollToTop";
import { QualityGateway } from "@/components/landing/QualityGateway";
import { QualityGatewayModal } from "@/components/landing/QualityGatewayModal";
import { hasQualityAccess } from "@/lib/accessRequest";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

import Index from "./pages/Index.tsx";
import ServicesPage from "./pages/Services.tsx";
import { Quality } from "./pages/Quality.tsx"; // ← هادي اللي تبدلت

import ContactPage from "./pages/Contact.tsx";
import AboutPage from "./pages/About.tsx";
import ExecutiveOverview from "./pages/ExecutiveOverview.tsx";
import GuidelinesPage from "./pages/Guidelines.tsx";
import LanguagesPage from "./pages/Languages.tsx";
import CompliancePage from "./pages/Compliance.tsx";
import DataCrowdPage from "./pages/DataCrowd.tsx";
import DataCrowContributor from "./pages/DataCrowContributor.tsx";
import InsightsPage from "./pages/Insights.tsx";
import TechnicalGap from "./pages/insights/TechnicalGap.tsx"; // ← هادي جديدة
import RiffianLanguageStatus from "./pages/insights/RiffianLanguageStatus.tsx";
import LinguisticTranscriptionCriticalPhase from "./pages/insights/LinguisticTranscriptionCriticalPhase.tsx";
import CrackingLinguisticCodeRifData from "./pages/insights/CrackingLinguisticCodeRifData.tsx";
import WaitlistPage from "./pages/Waitlist.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const ScrollRevealMount = () => {
  useScrollReveal();
  return null;
};

/**
 * Site entry gate (restored as it was before): the QualityGatewayModal
 * covers the whole site on load and the content underneath stays hidden
 * until the visitor enters (verified access key, or a submitted access
 * request followed by "Enter Website").
 *
 * /quality additionally keeps its own route guard below: the flag is
 * only set after a successful server-side verification
 * (see docs/QUALITY_ACCESS.md) — never by the request form itself.
 */
const QualityRoute = () => {
  const [unlocked] = useState(hasQualityAccess);
  return unlocked ? <Quality /> : <QualityGateway />;
};

const AppRoutes = () => {
  const [gatewayOpen, setGatewayOpen] = useState(true);

  return (
    <>
      <div aria-hidden={gatewayOpen} className={gatewayOpen ? "invisible" : undefined}>
        <ScrollToTop />
        <ScrollRevealMount />
        <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/quality" element={<QualityRoute />} />
        {/* Careers removed */}

        <Route path="/contact" element={<ContactPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/executive-overview" element={<ExecutiveOverview />} />
        <Route path="/guidelines" element={<GuidelinesPage />} />
        <Route path="/languages" element={<LanguagesPage />} />
        <Route path="/compliance" element={<CompliancePage />} />
        <Route path="/data-crowd" element={<DataCrowdPage />} />
        <Route path="/data-crow" element={<DataCrowContributor />} />
        <Route path="/insights" element={<InsightsPage />} />
        <Route path="/insights/technical-gap-llms" element={<TechnicalGap />} />
        <Route path="/insights/riffian-dialect-or-language" element={<RiffianLanguageStatus />} />
        <Route
          path="/insights/linguistic-transcription-critical-phase"
          element={<LinguisticTranscriptionCriticalPhase />}
        />

        <Route
          path="/insights/cracking-the-linguistic-code-rifdata"
          element={<CrackingLinguisticCodeRifData />}
        />

        <Route path="/waitlist" element={<WaitlistPage />} />

        {/* Careers removed (includes legacy /jobs alias) */}

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      {gatewayOpen && (
        <QualityGatewayModal onClose={() => setGatewayOpen(false)} redirectTo={null} />
      )}
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
