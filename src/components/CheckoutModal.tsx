import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { useCart } from './CartContext';
import { useAuth } from './AuthContext';
import { toast } from 'sonner@2.0.3';
import { Loader2, CreditCard } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Separator } from './ui/separator';

interface CheckoutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CheckoutModal({ open, onOpenChange, onSuccess }: CheckoutModalProps) {
  const { items, getTotalPrice, clearCart } = useCart();
  const { accessToken } = useAuth();
  const [loading, setLoading] = useState(false);

  const [direccion, setDireccion] = useState('');
  const [telefono, setTelefono] = useState('');
  const [metodoPago, setMetodoPago] = useState('tarjeta');
  const [detallesPago, setDetallesPago] = useState({
    numeroTarjeta: '',
    nombreTitular: '',
    expiracion: '',
    cvv: '',
    emailPaypal: '',
    numeroYape: '',
    numeroPlin: '',
  });

  const subtotal = getTotalPrice();
  const impuestos = subtotal * 0.18;
  const envio = subtotal > 350 ? 0 : 35;
  const total = subtotal + impuestos + envio;

  const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-0af3b0f0`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Create order
      const orderResponse = await fetch(`${serverUrl}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          items,
          metodoPago,
          direccionEnvio: { direccion, telefono },
        }),
      });

      if (!orderResponse.ok) {
        const error = await orderResponse.json();
        throw new Error(error.error || 'Error al crear pedido');
      }

      const { order } = await orderResponse.json();

      // Process payment (mock)
      const paymentResponse = await fetch(`${serverUrl}/payments/process`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          orderId: order.id,
          metodoPago,
          detallesPago: {
            ...detallesPago,
            // Sanitize sensitive data before sending (in real app)
          },
        }),
      });

      if (!paymentResponse.ok) {
        throw new Error('Error al procesar pago');
      }

      toast.success('¡Pedido realizado exitosamente! 🎮');
      clearCart();
      onSuccess();
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error(error.message || 'Error al procesar la compra');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Finalizar Compra
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Order Summary */}
          <div className="bg-muted/50 p-4 rounded-lg space-y-2">
            <h3 className="font-semibold">Resumen del Pedido</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Subtotal ({items.length} productos)</span>
                <span>S/ {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Impuestos (18%)</span>
                <span>S/ {impuestos.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Envío</span>
                <span>{envio === 0 ? 'GRATIS' : `S/ ${envio.toFixed(2)}`}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>S/ {total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Shipping Information */}
          <div className="space-y-4">
            <h3 className="font-semibold">Información de Envío</h3>
            
            <div className="space-y-2">
              <Label htmlFor="direccion">Dirección de Envío</Label>
              <Textarea
                id="direccion"
                placeholder="Calle, número, ciudad, código postal"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                required
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefono">Teléfono de Contacto</Label>
              <Input
                id="telefono"
                type="tel"
                placeholder="+51 999 999 999"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-4">
            <h3 className="font-semibold">Método de Pago</h3>
            
            <RadioGroup value={metodoPago} onValueChange={setMetodoPago}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="tarjeta" id="tarjeta" />
                <Label htmlFor="tarjeta">Tarjeta de Crédito/Débito</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="paypal" id="paypal" />
                <Label htmlFor="paypal">PayPal</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yape" id="yape" />
                <Label htmlFor="yape">Yape</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="plin" id="plin" />
                <Label htmlFor="plin">Plin</Label>
              </div>
            </RadioGroup>

            {/* Payment Details based on method */}
            {metodoPago === 'tarjeta' && (
              <div className="space-y-3 p-4 border rounded-lg">
                <div className="space-y-2">
                  <Label htmlFor="numeroTarjeta">Número de Tarjeta</Label>
                  <Input
                    id="numeroTarjeta"
                    placeholder="1234 5678 9012 3456"
                    value={detallesPago.numeroTarjeta}
                    onChange={(e) => setDetallesPago({ ...detallesPago, numeroTarjeta: e.target.value })}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="nombreTitular">Nombre del Titular</Label>
                  <Input
                    id="nombreTitular"
                    placeholder="Nombre completo"
                    value={detallesPago.nombreTitular}
                    onChange={(e) => setDetallesPago({ ...detallesPago, nombreTitular: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="expiracion">Vencimiento</Label>
                    <Input
                      id="expiracion"
                      placeholder="MM/AA"
                      value={detallesPago.expiracion}
                      onChange={(e) => setDetallesPago({ ...detallesPago, expiracion: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cvv">CVV</Label>
                    <Input
                      id="cvv"
                      placeholder="123"
                      maxLength={4}
                      value={detallesPago.cvv}
                      onChange={(e) => setDetallesPago({ ...detallesPago, cvv: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {metodoPago === 'paypal' && (
              <div className="space-y-2 p-4 border rounded-lg">
                <Label htmlFor="emailPaypal">Email de PayPal</Label>
                <Input
                  id="emailPaypal"
                  type="email"
                  placeholder="tu@email.com"
                  value={detallesPago.emailPaypal}
                  onChange={(e) => setDetallesPago({ ...detallesPago, emailPaypal: e.target.value })}
                  required
                />
              </div>
            )}

            {metodoPago === 'yape' && (
              <div className="space-y-2 p-4 border rounded-lg">
                <Label htmlFor="numeroYape">Número de Yape</Label>
                <Input
                  id="numeroYape"
                  type="tel"
                  placeholder="999 999 999"
                  value={detallesPago.numeroYape}
                  onChange={(e) => setDetallesPago({ ...detallesPago, numeroYape: e.target.value })}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Realiza la transferencia al número: 987 654 321
                </p>
              </div>
            )}

            {metodoPago === 'plin' && (
              <div className="space-y-2 p-4 border rounded-lg">
                <Label htmlFor="numeroPlin">Número de Plin</Label>
                <Input
                  id="numeroPlin"
                  type="tel"
                  placeholder="999 999 999"
                  value={detallesPago.numeroPlin}
                  onChange={(e) => setDetallesPago({ ...detallesPago, numeroPlin: e.target.value })}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Realiza la transferencia al número: 987 654 321
                </p>
              </div>
            )}
          </div>

          <div className="bg-yellow-500/10 border border-yellow-500/20 p-3 rounded-lg">
            <p className="text-xs text-yellow-700 dark:text-yellow-400">
              <strong>Nota:</strong> Este es un sistema de demostración. No se procesarán pagos reales.
            </p>
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Procesando...
              </>
            ) : (
              `Pagar S/ ${total.toFixed(2)}`
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
