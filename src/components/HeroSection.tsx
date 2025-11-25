import { Button } from "./ui/button";
import { ImageWithFallback } from "./figma/ImageWithFallback";

interface HeroSectionProps {
  onViewCatalog?: () => void;
}

export function HeroSection({ onViewCatalog }: HeroSectionProps) {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1744472649709-22a4eedb172a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXRybyUyMGdhbWluZyUyMGNvbnNvbGV8ZW58MXx8fHwxNzU4ODQzMzU0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
          alt="Retro Gaming Console"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/60" />
      </div>
      
      <div className="relative z-10 text-center text-white max-w-4xl mx-auto px-4">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
          Game Vault
          <span className="block text-yellow-400">Tienda Retro</span>
        </h1>
        <p className="text-xl md:text-2xl mb-8 text-gray-200 max-w-2xl mx-auto">
          Las mejores consolas y juegos clásicos. Productos originales, 
          precios únicos y envío gratis en pedidos superiores a S/ 350.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" className="text-lg px-8" onClick={onViewCatalog}>
            Ver Ofertas Especiales
          </Button>
          <Button 
            size="lg" 
            variant="outline" 
            className="text-lg px-8 border-white text-white hover:bg-white hover:text-black"
            onClick={onViewCatalog}
          >
            Catálogo Completo
          </Button>
        </div>
        <div className="mt-8 flex items-center justify-center gap-8 text-sm text-gray-300 flex-wrap">
          <div className="flex items-center gap-2">
            ✅ <span>Productos Originales</span>
          </div>
          <div className="flex items-center gap-2">
            🚚 <span>Envío Gratis S/ 350+</span>
          </div>
          <div className="flex items-center gap-2">
            🔒 <span>Compra Segura</span>
          </div>
          <div className="flex items-center gap-2">
            💳 <span>PayPal, Yape, Plin</span>
          </div>
        </div>
      </div>
    </section>
  );
}