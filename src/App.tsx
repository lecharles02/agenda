import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./components/ThemeProvider";
import { AudioProvider } from "./contexts/AudioContext";
import { ServicesProvider } from './contexts/ServicesContext';
import { ContactProvider } from './contexts/ContactContext';
// Temporariamente desativado para resolver problemas de renderização
// import { PWAInstall } from "./components/PWAInstall";
import { lazy, Suspense } from "react";

// Carregamento lazy dos componentes de página
const Index = lazy(() => import("./pages/Index"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Componente de fallback para carregamento
const PageLoader = () => (
  <div className="flex h-screen w-full items-center justify-center bg-background">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
  </div>
);

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="light" storageKey="estetica-theme">
      <ServicesProvider>
          <ContactProvider>
            <AudioProvider>
          <Toaster />
          <Sonner />
          {/* Temporariamente desativado para resolver problemas de renderização */}
          {/* <PWAInstall /> */}
          <BrowserRouter>
            <Routes>
              <Route path="/" element={
                <Suspense fallback={<PageLoader />}>
                  <Index />
                </Suspense>
              } />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={
                <Suspense fallback={<PageLoader />}>
                  <NotFound />
                </Suspense>
              } />
            </Routes>
          </BrowserRouter>
            </AudioProvider>
          </ContactProvider>
        </ServicesProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
