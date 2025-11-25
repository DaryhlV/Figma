import { Gamepad2, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-muted/50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Gamepad2 className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg">Game Vault</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Tu tienda de confianza para videojuegos y consolas retro. 
              Más de 15 años preservando la historia del gaming.
            </p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div>⭐ 4.9/5 en reseñas</div>
              <div>📦 +10,000 pedidos</div>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Productos</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Consolas Nintendo</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Consolas Sega</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">PlayStation Retro</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Arcade & Atari</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Accesorios</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Ayuda</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Política de Envíos</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Devoluciones</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Garantías</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Contacto</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Cuenta</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Mi Cuenta</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Mis Pedidos</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Lista de Deseos</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Reseñas</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Newsletter</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t mt-8 pt-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
            <p className="text-sm text-muted-foreground">
              © 2025 Game Vault. Todos los derechos reservados.
            </p>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              Hecho con <Heart className="h-4 w-4 text-red-500 fill-red-500" /> para los retro gamers
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-4">
              <span>📞 +51 999 123 456</span>
              <span>✉️ info@gamevault.com</span>
            </div>
            <div className="flex items-center gap-4">
              <span>🔒 Pago Seguro SSL</span>
              <span>🚚 Envío 24-48h</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}