import { useState } from "react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Gamepad2, ShoppingCart, User, LogOut, LayoutDashboard, Package } from "lucide-react";
import { useCart } from "./CartContext";
import { useAuth } from "./AuthContext";
import { CartModal } from "./CartModal";
import { AuthModal } from "./AuthModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

interface HeaderProps {
  onNavigate?: (section: string) => void;
}

export function Header({ onNavigate }: HeaderProps) {
  const { getTotalItems } = useCart();
  const { user, profile, signOut } = useAuth();
  const totalItems = getTotalItems();
  
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
  };

  const handleNavigation = (section: string) => {
    if (onNavigate) {
      onNavigate(section);
    }
  };

  return (
    <>
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between px-4">
          <button 
            onClick={() => handleNavigation('home')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <Gamepad2 className="h-8 w-8 text-primary" />
            <span className="font-bold text-xl">Game Vault</span>
          </button>
          
          <nav className="hidden md:flex items-center gap-6">
            <button 
              onClick={() => handleNavigation('consolas')}
              className="hover:text-primary transition-colors"
            >
              Consolas
            </button>
            <button 
              onClick={() => handleNavigation('juegos')}
              className="hover:text-primary transition-colors"
            >
              Juegos
            </button>
            <button 
              onClick={() => handleNavigation('ofertas')}
              className="hover:text-primary transition-colors"
            >
              Ofertas
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className="relative"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
                  {totalItems}
                </Badge>
              )}
            </Button>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <User className="h-5 w-5" />
                    <span className="hidden md:inline">{profile?.nombre}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>Mi Cuenta</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  
                  {profile?.rol === 'admin' && (
                    <>
                      <DropdownMenuItem onClick={() => handleNavigation('admin')}>
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        Panel Admin
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  
                  <DropdownMenuItem onClick={() => handleNavigation('perfil')}>
                    <User className="mr-2 h-4 w-4" />
                    Mi Perfil
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem onClick={() => handleNavigation('pedidos')}>
                    <Package className="mr-2 h-4 w-4" />
                    Mis Pedidos
                  </DropdownMenuItem>
                  
                  <DropdownMenuSeparator />
                  
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Cerrar Sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                variant="default" 
                size="sm"
                onClick={() => setAuthOpen(true)}
              >
                Iniciar Sesión
              </Button>
            )}
          </div>
        </div>
      </header>

      <CartModal open={cartOpen} onOpenChange={setCartOpen} />
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}