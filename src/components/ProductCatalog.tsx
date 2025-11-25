import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { ProductFiltersPanel, ProductFilters } from './ProductFilters';
import { ProductReviews } from './ProductReviews';
import { useCart } from './CartContext';
import { toast } from 'sonner@2.0.3';
import { projectId } from '../utils/supabase/info';
import { Search, ShoppingCart, Star, Package, Loader2, X } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Separator } from './ui/separator';

interface Product {
  id: string;
  nombre: string;
  precio: number;
  imagen: string;
  descripcion?: string;
  tipo: 'consola' | 'juego';
  consola: string;
  genero?: string;
  condicion: string;
  rareza: string;
  stock: number;
}

export function ProductCatalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { addToCart } = useCart();

  const [filters, setFilters] = useState<ProductFilters>({
    consola: '',
    genero: '',
    condicion: '',
    rareza: '',
    search: '',
  });

  const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-0af3b0f0`;

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, products, searchQuery]);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${serverUrl}/products`);
      
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products);
        setFilteredProducts(data.products);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...products];

    // Apply filters
    if (filters.consola) {
      filtered = filtered.filter(p => p.consola === filters.consola);
    }
    if (filters.genero) {
      filtered = filtered.filter(p => p.genero === filters.genero);
    }
    if (filters.condicion) {
      filtered = filtered.filter(p => p.condicion === filters.condicion);
    }
    if (filters.rareza) {
      filtered = filtered.filter(p => p.rareza === filters.rareza);
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.nombre.toLowerCase().includes(query) ||
        p.descripcion?.toLowerCase().includes(query) ||
        p.consola.toLowerCase().includes(query)
      );
    }

    setFilteredProducts(filtered);
  };

  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) {
      toast.error('Producto sin stock');
      return;
    }

    addToCart({
      id: product.id,
      nombre: product.nombre,
      precio: product.precio,
      imagen: product.imagen,
      tipo: product.tipo,
    });
    toast.success('Producto agregado al carrito');
  };

  const clearFilters = () => {
    setFilters({
      consola: '',
      genero: '',
      condicion: '',
      rareza: '',
      search: '',
    });
    setSearchQuery('');
  };

  const getRarezaBadgeColor = (rareza: string) => {
    switch (rareza) {
      case 'legendario': return 'bg-purple-500 text-white';
      case 'muy-raro': return 'bg-red-500 text-white';
      case 'raro': return 'bg-yellow-500 text-black';
      default: return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-2">Catálogo de Productos</h1>
        <p className="text-muted-foreground">
          Explora nuestra colección de videojuegos y consolas retro
        </p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Buscar productos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-10"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2"
            >
              <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-20">
            <ProductFiltersPanel
              filters={filters}
              onFilterChange={setFilters}
              onClearFilters={clearFilters}
            />
          </div>
        </div>

        {/* Products Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Package className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
                <p className="text-muted-foreground">No se encontraron productos</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Intenta ajustar los filtros o la búsqueda
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={clearFilters}
                >
                  Limpiar Filtros
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="mb-4 text-sm text-muted-foreground">
                Mostrando {filteredProducts.length} {filteredProducts.length === 1 ? 'producto' : 'productos'}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProducts.map((product) => (
                  <Card key={product.id} className="flex flex-col">
                    <CardHeader className="p-0">
                      <div className="relative aspect-square overflow-hidden rounded-t-lg">
                        <ImageWithFallback
                          src={product.imagen}
                          alt={product.nombre}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300 cursor-pointer"
                          onClick={() => setSelectedProduct(product)}
                        />
                        {product.stock <= 0 && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                            <Badge variant="destructive">Sin Stock</Badge>
                          </div>
                        )}
                        {product.rareza !== 'comun' && (
                          <Badge className={`absolute top-2 right-2 ${getRarezaBadgeColor(product.rareza)}`}>
                            {product.rareza === 'muy-raro' ? 'Muy Raro' : 
                             product.rareza === 'legendario' ? 'Legendario' : 'Raro'}
                          </Badge>
                        )}
                      </div>
                    </CardHeader>

                    <CardContent className="flex-1 pt-4">
                      <CardTitle
                        className="text-lg mb-2 cursor-pointer hover:text-primary transition-colors line-clamp-2"
                        onClick={() => setSelectedProduct(product)}
                      >
                        {product.nombre}
                      </CardTitle>
                      <CardDescription className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="secondary">{product.consola}</Badge>
                          {product.genero && (
                            <Badge variant="outline">{product.genero}</Badge>
                          )}
                        </div>
                        <div className="text-sm capitalize">
                          Condición: {product.condicion}
                        </div>
                      </CardDescription>
                    </CardContent>

                    <CardFooter className="flex items-center justify-between pt-4 border-t">
                      <div>
                        <p className="text-2xl">S/ {product.precio.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">
                          Stock: {product.stock}
                        </p>
                      </div>
                      <Button
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock <= 0}
                        size="sm"
                      >
                        <ShoppingCart className="h-4 w-4 mr-1" />
                        Agregar
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Product Detail Modal */}
      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        {selectedProduct && (
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedProduct.nombre}</DialogTitle>
            </DialogHeader>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Product Image */}
              <div>
                <div className="aspect-square overflow-hidden rounded-lg border">
                  <ImageWithFallback
                    src={selectedProduct.imagen}
                    alt={selectedProduct.nombre}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Product Info */}
              <div className="space-y-4">
                <div>
                  <p className="text-3xl">S/ {selectedProduct.precio.toFixed(2)}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Stock disponible: {selectedProduct.stock}
                  </p>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <Badge variant="secondary">{selectedProduct.tipo}</Badge>
                  <Badge variant="secondary">{selectedProduct.consola}</Badge>
                  {selectedProduct.genero && (
                    <Badge variant="outline">{selectedProduct.genero}</Badge>
                  )}
                  <Badge className="capitalize">{selectedProduct.condicion}</Badge>
                  {selectedProduct.rareza !== 'comun' && (
                    <Badge className={getRarezaBadgeColor(selectedProduct.rareza)}>
                      {selectedProduct.rareza === 'muy-raro' ? 'Muy Raro' : 
                       selectedProduct.rareza === 'legendario' ? 'Legendario' : 'Raro'}
                    </Badge>
                  )}
                </div>

                {selectedProduct.descripcion && (
                  <div>
                    <h3 className="font-semibold mb-2">Descripción</h3>
                    <p className="text-sm text-muted-foreground">
                      {selectedProduct.descripcion}
                    </p>
                  </div>
                )}

                <Button
                  onClick={() => {
                    handleAddToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  disabled={selectedProduct.stock <= 0}
                  className="w-full"
                  size="lg"
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  {selectedProduct.stock <= 0 ? 'Sin Stock' : 'Agregar al Carrito'}
                </Button>
              </div>
            </div>

            <Separator className="my-6" />

            {/* Reviews Section */}
            <ProductReviews productId={selectedProduct.id} />
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
