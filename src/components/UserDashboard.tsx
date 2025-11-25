import { useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { toast } from 'sonner@2.0.3';
import { projectId } from '../utils/supabase/info';
import { Package, User, Loader2, MapPin, Phone } from 'lucide-react';
import { Separator } from './ui/separator';

export function UserDashboard() {
  const { profile, accessToken, refreshProfile } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  
  const [profileForm, setProfileForm] = useState({
    nombre: '',
    direccion: '',
    telefono: '',
  });

  const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-0af3b0f0`;

  useEffect(() => {
    if (profile) {
      setProfileForm({
        nombre: profile.nombre || '',
        direccion: profile.direccion || '',
        telefono: profile.telefono || '',
      });
    }
    fetchOrders();
  }, [profile]);

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${serverUrl}/orders`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);

    try {
      const response = await fetch(`${serverUrl}/user/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(profileForm),
      });

      if (response.ok) {
        await refreshProfile();
        toast.success('Perfil actualizado exitosamente');
      } else {
        toast.error('Error al actualizar perfil');
      }
    } catch (error) {
      toast.error('Error al actualizar perfil');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'entregado': return 'default';
      case 'procesando': return 'secondary';
      case 'enviado': return 'outline';
      case 'cancelado': return 'destructive';
      default: return 'outline';
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-2">Mi Cuenta</h1>
        <p className="text-muted-foreground">Gestiona tu perfil y pedidos</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="profile">Mi Perfil</TabsTrigger>
          <TabsTrigger value="orders">Mis Pedidos ({orders.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Información Personal
              </CardTitle>
              <CardDescription>Actualiza tu información de perfil</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={updateProfile} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="nombre">Nombre Completo</Label>
                  <Input
                    id="nombre"
                    value={profileForm.nombre}
                    onChange={(e) => setProfileForm({ ...profileForm, nombre: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profile?.email}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">El email no se puede modificar</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="direccion" className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Dirección
                  </Label>
                  <Input
                    id="direccion"
                    value={profileForm.direccion}
                    onChange={(e) => setProfileForm({ ...profileForm, direccion: e.target.value })}
                    placeholder="Tu dirección completa"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="telefono" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Teléfono
                  </Label>
                  <Input
                    id="telefono"
                    type="tel"
                    value={profileForm.telefono}
                    onChange={(e) => setProfileForm({ ...profileForm, telefono: e.target.value })}
                    placeholder="+51 999 999 999"
                  />
                </div>

                <div className="pt-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                    <Badge variant="outline">{profile?.rol}</Badge>
                    <span>•</span>
                    <span>Miembro desde {new Date(profile?.fechaRegistro || '').toLocaleDateString()}</span>
                  </div>

                  <Button type="submit" disabled={updating}>
                    {updating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Guardando...
                      </>
                    ) : (
                      'Guardar Cambios'
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <div className="space-y-4">
            {orders.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Package className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
                  <p className="text-muted-foreground">No tienes pedidos aún</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    ¡Empieza a comprar en Game Vault!
                  </p>
                </CardContent>
              </Card>
            ) : (
              orders.map((order) => (
                <Card key={order.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">Pedido #{order.id.substring(0, 12)}</CardTitle>
                        <CardDescription>
                          {new Date(order.fecha).toLocaleDateString('es-ES', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </CardDescription>
                      </div>
                      <Badge variant={getStatusColor(order.estado)}>
                        {order.estado}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Order Items */}
                      <div className="space-y-2">
                        <h4 className="font-semibold text-sm">Productos:</h4>
                        {order.items?.map((item: any, index: number) => (
                          <div key={index} className="flex justify-between text-sm">
                            <span>{item.nombre} x{item.cantidad}</span>
                            <span>${(item.precio * item.cantidad).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <Separator />

                      {/* Order Summary */}
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Subtotal</span>
                          <span>S/ {order.subtotal?.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Impuestos</span>
                          <span>S/ {order.impuestos?.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Envío</span>
                          <span>{order.envio === 0 ? 'GRATIS' : `S/ ${order.envio?.toFixed(2)}`}</span>
                        </div>
                        <Separator className="my-2" />
                        <div className="flex justify-between font-semibold">
                          <span>Total</span>
                          <span>S/ {order.total?.toFixed(2)}</span>
                        </div>
                      </div>

                      {/* Shipping Info */}
                      {order.direccionEnvio && (
                        <>
                          <Separator />
                          <div className="text-sm">
                            <h4 className="font-semibold mb-1">Dirección de envío:</h4>
                            <p className="text-muted-foreground">{order.direccionEnvio.direccion}</p>
                            <p className="text-muted-foreground">Tel: {order.direccionEnvio.telefono}</p>
                          </div>
                        </>
                      )}

                      {/* Payment Method */}
                      <div className="text-sm">
                        <span className="text-muted-foreground">Método de pago: </span>
                        <span className="capitalize">{order.metodoPago}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
