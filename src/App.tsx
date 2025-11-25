import { useState } from "react";
import { Header } from "./components/Header";
import { HeroSection } from "./components/HeroSection";
import { ConsolasSection } from "./components/ConsolasSection";
import { JuegosSection } from "./components/JuegosSection";
import { ArcadeSection } from "./components/ArcadeSection";
import { Footer } from "./components/Footer";
import { CartProvider } from "./components/CartContext";
import { AuthProvider } from "./components/AuthContext";
import { AdminDashboard } from "./components/AdminDashboard";
import { UserDashboard } from "./components/UserDashboard";
import { ProductCatalog } from "./components/ProductCatalog";
import { InitializeStore } from "./components/InitializeStore";
import { Toaster } from "./components/ui/sonner";

type AppSection = 'home' | 'consolas' | 'juegos' | 'ofertas' | 'admin' | 'perfil' | 'pedidos' | 'catalogo';

export default function App() {
  const [currentSection, setCurrentSection] = useState<AppSection>('home');

  const renderSection = () => {
    switch (currentSection) {
      case 'admin':
        return <AdminDashboard />;
      case 'perfil':
      case 'pedidos':
        return <UserDashboard />;
      case 'catalogo':
        return <ProductCatalog />;
      case 'home':
      default:
        return (
          <>
            <HeroSection onViewCatalog={() => setCurrentSection('catalogo')} />
            <ConsolasSection />
            <JuegosSection onViewCatalog={() => setCurrentSection('catalogo')} />
            <ArcadeSection />
          </>
        );
    }
  };

  return (
    <AuthProvider>
      <CartProvider>
        <div className="min-h-screen flex flex-col">
          <Header onNavigate={(section) => setCurrentSection(section as AppSection)} />
          <main className="flex-1">
            {renderSection()}
          </main>
          <Footer />
        </div>
        <InitializeStore />
        <Toaster position="top-right" />
      </CartProvider>
    </AuthProvider>
  );
}