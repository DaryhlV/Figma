import { useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { toast } from 'sonner@2.0.3';
import { projectId } from '../utils/supabase/info';
import { DollarSign, Package, ShoppingCart, Users, TrendingUp, Loader2 } from 'lucide-react';
import { Textarea } from './ui/textarea';

interface Analytics {
  totalVentas: number;
  totalPedidos: number;
  totalProductos: number;
  totalUsuarios: number;
  pedidosPorEstado: Record<string, number>;
  popularProducts: Array<{ productId: string; ventas: number }>;
  ventasPorMes: Record<string, number>;
}

export function AdminDashboard() {
  const { accessToken, isAdmin } = useAuth();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const [newProduct, setNewProduct] = useState({
    nombre: '',
    precio: '',
    imagen: '',
    descripcion: '',
    tipo: 'juego',
    consola: '',
    genero: '',
    condicion: 'nuevo',
    rareza: 'comun',
    stock: '',
  });

  const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-0af3b0f0`;

  useEffect(() => {
    if (isAdmin()) {
      fetchAnalytics();
      fetchOrders();
    }
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch(`${serverUrl}/admin/analytics`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (response.ok) {
        const data = await response.json();
        setAnalytics(data.analytics);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${serverUrl}/admin/orders`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });

      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const updateOrderStatus = async (orderId: string, estado: string) => {
    try {
      const response = await fetch(`${serverUrl}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ estado }),
      });

      if (response.ok) {
        toast.success('Estado del pedido actualizado');
        fetchOrders();
        fetchAnalytics();
      }
    } catch (error) {
      toast.error('Error al actualizar estado');
    }
  };

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch(`${serverUrl}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          ...newProduct,
          precio: parseFloat(newProduct.precio),
          stock: parseInt(newProduct.stock),
        }),
      });

      if (response.ok) {
        toast.success('Producto creado exitosamente');
        setNewProduct({
          nombre: '',
          precio: '',
          imagen: '',
          descripcion: '',
          tipo: 'juego',
          consola: '',
          genero: '',
          condicion: 'nuevo',
          rareza: 'comun',
          stock: '',
        });
        fetchAnalytics();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Error al crear producto');
      }
    } catch (error) {
      toast.error('Error al crear producto');
    }
  };

  if (!isAdmin()) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">Acceso denegado. Solo administradores.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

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
        <h1 className="text-3xl mb-2">Panel de Administración</h1>
        <p className="text-muted-foreground">Gestiona tu tienda Game Vault</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 mb-8">
          <TabsTrigger value="overview">Resumen</TabsTrigger>
          <TabsTrigger value="orders">Pedidos</TabsTrigger>
          <TabsTrigger value="products">Productos</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Ventas Totales</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl">S/ {analytics?.totalVentas.toFixed(2) || '0.00'}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Pedidos</CardTitle>
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl">{analytics?.totalPedidos || 0}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Productos</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl">{analytics?.totalProductos || 0}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Usuarios</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl">{analytics?.totalUsuarios || 0}</div>
              </CardContent>
            </Card>
          </div>

          {/* Orders by Status */}
          <Card>
            <CardHeader>
              <CardTitle>Pedidos por Estado</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {analytics?.pedidosPorEstado && Object.entries(analytics.pedidosPorEstado).map(([estado, count]) => (
                  <div key={estado} className="flex items-center justify-between">
                    <span className="capitalize">{estado}</span>
                    <Badge variant="secondary">{count}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Popular Products */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Productos Más Vendidos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {analytics?.popularProducts?.slice(0, 5).map((item, index) => (
                  <div key={item.productId} className="flex items-center justify-between">
                    <span className="text-sm">#{index + 1} - {item.productId}</span>
                    <Badge>{item.ventas} ventas</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Gestión de Pedidos</CardTitle>
              <CardDescription>Administra todos los pedidos de la tienda</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-xs">{order.id.substring(0, 16)}...</TableCell>
                      <TableCell>{new Date(order.fecha).toLocaleDateString()}</TableCell>
                      <TableCell>S/ {order.total.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant={
                          order.estado === 'entregado' ? 'default' :
                          order.estado === 'procesando' ? 'secondary' :
                          order.estado === 'cancelado' ? 'destructive' :
                          'outline'
                        }>
                          {order.estado}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={order.estado}
                          onValueChange={(value) => updateOrderStatus(order.id, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pendiente">Pendiente</SelectItem>
                            <SelectItem value="procesando">Procesando</SelectItem>
                            <SelectItem value="enviado">Enviado</SelectItem>
                            <SelectItem value="entregado">Entregado</SelectItem>
                            <SelectItem value="cancelado">Cancelado</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products">
          <Card>
            <CardHeader>
              <CardTitle>Crear Nuevo Producto</CardTitle>
              <CardDescription>Agrega productos al catálogo</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={createProduct} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nombre">Nombre del Producto</Label>
                    <Input
                      id="nombre"
                      value={newProduct.nombre}
                      onChange={(e) => setNewProduct({ ...newProduct, nombre: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="precio">Precio</Label>
                    <Input
                      id="precio"
                      type="number"
                      step="0.01"
                      value={newProduct.precio}
                      onChange={(e) => setNewProduct({ ...newProduct, precio: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tipo">Tipo</Label>
                    <Select
                      value={newProduct.tipo}
                      onValueChange={(value) => setNewProduct({ ...newProduct, tipo: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="consola">Consola</SelectItem>
                        <SelectItem value="juego">Juego</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="consola">Consola</Label>
                    <Select
                      value={newProduct.consola}
                      onValueChange={(value) => setNewProduct({ ...newProduct, consola: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona consola" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NES">NES</SelectItem>
                        <SelectItem value="SNES">SNES</SelectItem>
                        <SelectItem value="Sega Genesis">Sega Genesis</SelectItem>
                        <SelectItem value="PlayStation">PlayStation</SelectItem>
                        <SelectItem value="N64">N64</SelectItem>
                        <SelectItem value="Game Boy">Game Boy</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="genero">Género</Label>
                    <Input
                      id="genero"
                      value={newProduct.genero}
                      onChange={(e) => setNewProduct({ ...newProduct, genero: e.target.value })}
                      placeholder="Acción, Aventura, RPG..."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="condicion">Condición</Label>
                    <Select
                      value={newProduct.condicion}
                      onValueChange={(value) => setNewProduct({ ...newProduct, condicion: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nuevo">Nuevo</SelectItem>
                        <SelectItem value="usado">Usado</SelectItem>
                        <SelectItem value="reacondicionado">Reacondicionado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="rareza">Rareza</Label>
                    <Select
                      value={newProduct.rareza}
                      onValueChange={(value) => setNewProduct({ ...newProduct, rareza: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="comun">Común</SelectItem>
                        <SelectItem value="raro">Raro</SelectItem>
                        <SelectItem value="muy-raro">Muy Raro</SelectItem>
                        <SelectItem value="legendario">Legendario</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stock">Stock</Label>
                    <Input
                      id="stock"
                      type="number"
                      value={newProduct.stock}
                      onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="imagen">URL de Imagen</Label>
                  <Input
                    id="imagen"
                    type="url"
                    value={newProduct.imagen}
                    onChange={(e) => setNewProduct({ ...newProduct, imagen: e.target.value })}
                    placeholder="https://..."
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="descripcion">Descripción</Label>
                  <Textarea
                    id="descripcion"
                    value={newProduct.descripcion}
                    onChange={(e) => setNewProduct({ ...newProduct, descripcion: e.target.value })}
                    rows={3}
                  />
                </div>

                <Button type="submit" className="w-full">
                  Crear Producto
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
