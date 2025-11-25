import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from './ui/sheet';
import { Button } from './ui/button';
import { useCart } from './CartContext';
import { useAuth } from './AuthContext';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { Separator } from './ui/separator';
import { useState } from 'react';
import { CheckoutModal } from './CheckoutModal';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface CartModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CartModal({ open, onOpenChange }: CartModalProps) {
  const { items, removeFromCart, updateQuantity, getTotalPrice } = useCart();
  const { user } = useAuth();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const subtotal = getTotalPrice();
  const impuestos = subtotal * 0.18; // 18% tax
  const envio = subtotal > 350 ? 0 : 35; // Free shipping over S/ 350
  const total = subtotal + impuestos + envio;

  const handleCheckout = () => {
    if (!user) {
      // User needs to login first
      onOpenChange(false);
      // This would trigger the auth modal - we'll handle this in Header
      return;
    }
    setCheckoutOpen(true);
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-lg flex flex-col">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Carrito de Compras
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto py-4">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center gap-4">
                <ShoppingBag className="h-16 w-16 text-muted-foreground opacity-50" />
                <div>
                  <p className="text-muted-foreground">Tu carrito está vacío</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    ¡Agrega algunos productos retro!
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4 p-4 bg-muted/50 rounded-lg">
                    <ImageWithFallback
                      src={item.imagen}
                      alt={item.nombre}
                      className="w-20 h-20 object-cover rounded"
                    />
                    
                    <div className="flex-1 min-w-0">
                      <h4 className="truncate">{item.nombre}</h4>
                      <p className="text-sm text-muted-foreground">S/ {item.precio.toFixed(2)}</p>
                      
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => updateQuantity(item.id, item.cantidad - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        
                        <span className="w-8 text-center">{item.cantidad}</span>
                        
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => updateQuantity(item.id, item.cantidad + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 ml-auto text-destructive"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    <div className="text-right">
                      <p>S/ {(item.precio * item.cantidad).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {items.length > 0 && (
            <SheetFooter className="flex-col gap-4 border-t pt-4">
              <div className="space-y-2 w-full">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>S/ {subtotal.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Impuestos (18%)</span>
                  <span>S/ {impuestos.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Envío</span>
                  <span>
                    {envio === 0 ? (
                      <span className="text-green-600">GRATIS</span>
                    ) : (
                      `S/ ${envio.toFixed(2)}`
                    )}
                  </span>
                </div>

                <Separator />
                
                <div className="flex justify-between">
                  <span>Total</span>
                  <span>S/ {total.toFixed(2)}</span>
                </div>
              </div>

              <Button className="w-full" size="lg" onClick={handleCheckout}>
                {user ? 'Proceder al Pago' : 'Iniciar Sesión para Comprar'}
              </Button>

              {subtotal < 350 && subtotal > 0 && (
                <p className="text-xs text-muted-foreground text-center">
                  Agrega S/ {(350 - subtotal).toFixed(2)} más para envío gratis
                </p>
              )}
            </SheetFooter>
          )}
        </SheetContent>
      </Sheet>

      <CheckoutModal
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        onSuccess={() => {
          onOpenChange(false);
          setCheckoutOpen(false);
        }}
      />
    </>
  );
}
