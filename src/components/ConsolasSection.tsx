import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { useCart } from "./CartContext";
import { ShoppingCart, Heart } from "lucide-react";

const consolas = [
  {
    id: "nes-001",
    nombre: "Nintendo Entertainment System",
    año: "1985",
    descripcion: "La consola que revivió la industria de videojuegos después del crash de 1983.",
    juegosPopulares: ["Super Mario Bros", "The Legend of Zelda", "Metroid"],
    precio: 149.99,
    precioOriginal: 199.99,
    stock: 8,
    estado: "Excelente",
    imagen: "https://images.unsplash.com/photo-1649341566042-8b3f5103c3f3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aW50YWdlJTIwdmlkZW8lMjBnYW1lc3xlbnwxfHx8fDE3NTg4NDMzNTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
  },
  {
    id: "genesis-001",
    nombre: "Sega Genesis",
    año: "1988",
    descripcion: "La consola de 16 bits que compitió directamente con Nintendo en los 90s.",
    juegosPopulares: ["Sonic the Hedgehog", "Streets of Rage", "Golden Axe"],
    precio: 129.99,
    precioOriginal: 159.99,
    stock: 5,
    estado: "Muy Bueno",
    imagen: "https://images.unsplash.com/photo-1592509314528-afd0c8241a04?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuaW50ZW5kbyUyMGdhbWVib3klMjBjbGFzc2ljfGVufDF8fHx8MTc1ODg0MzM1NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
  },
  {
    id: "snes-001",
    nombre: "Super Nintendo",
    año: "1990",
    descripcion: "La evolución de 16 bits de Nintendo que definió una generación de gamers.",
    juegosPopulares: ["Super Mario World", "Link to the Past", "Super Metroid"],
    precio: 179.99,
    precioOriginal: 219.99,
    stock: 12,
    estado: "Excelente",
    imagen: "https://images.unsplash.com/photo-1744472649709-22a4eedb172a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXRybyUyMGdhbWluZyUyMGNvbnNvbGV8ZW58MXx8fHwxNzU4ODQzMzU0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
  },
  {
    id: "ps1-001",
    nombre: "PlayStation Original",
    año: "1994",
    descripcion: "La primera incursión de Sony en videojuegos que cambió la industria para siempre.",
    juegosPopulares: ["Final Fantasy VII", "Metal Gear Solid", "Crash Bandicoot"],
    precio: 99.99,
    precioOriginal: 129.99,
    stock: 3,
    estado: "Bueno",
    imagen: "https://images.unsplash.com/photo-1649341566042-8b3f5103c3f3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aW50YWdlJTIwdmlkZW8lMjBnYW1lc3xlbnwxfHx8fDE3NTg4NDMzNTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
  }
];

export function ConsolasSection() {
  const { addToCart } = useCart();

  const handleAddToCart = (consola: typeof consolas[0]) => {
    addToCart({
      id: consola.id,
      nombre: consola.nombre,
      precio: consola.precio,
      imagen: consola.imagen,
      tipo: 'consola'
    });
  };

  return (
    <section id="consolas" className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Consolas en Venta</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Consolas originales restauradas y probadas. Todas vienen con garantía 
            de 30 días y cables incluidos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
          {consolas.map((consola, index) => (
            <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative aspect-video overflow-hidden">
                <ImageWithFallback
                  src={consola.imagen}
                  alt={consola.nombre}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                >
                  <Heart className="h-4 w-4" />
                </Button>
                {consola.stock < 5 && (
                  <Badge className="absolute top-2 left-2 bg-red-500">
                    Solo {consola.stock} disponibles
                  </Badge>
                )}
              </div>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">{consola.nombre}</CardTitle>
                  <Badge variant="secondary">{consola.año}</Badge>
                </div>
                <CardDescription className="text-sm">
                  {consola.descripcion}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{consola.estado}</Badge>
                  <span className="text-sm text-muted-foreground">• Stock: {consola.stock}</span>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2 text-sm">Juegos Populares:</h4>
                  <div className="flex flex-wrap gap-1">
                    {consola.juegosPopulares.slice(0, 2).map((juego, juegoIndex) => (
                      <Badge key={juegoIndex} variant="outline" className="text-xs">
                        {juego}
                      </Badge>
                    ))}
                    {consola.juegosPopulares.length > 2 && (
                      <Badge variant="outline" className="text-xs">
                        +{consola.juegosPopulares.length - 2}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold">S/ {consola.precio}</span>
                      <span className="text-sm text-muted-foreground line-through">
                        S/ {consola.precioOriginal}
                      </span>
                    </div>
                    <span className="text-xs text-green-600">
                      Ahorras S/ {(consola.precioOriginal - consola.precio).toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button 
                    className="flex-1" 
                    onClick={() => handleAddToCart(consola)}
                    disabled={consola.stock === 0}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Añadir al Carrito
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}