import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Star, Calendar, Users, ShoppingCart, Heart, ArrowRight } from "lucide-react";
import { useCart } from "./CartContext";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { toast } from "sonner@2.0.3";

const juegosMiticos = [
  {
    id: "mario-bros-001",
    titulo: "Super Mario Bros",
    año: 1985,
    consola: "NES",
    descripcion: "El juego que salvó la industria de videojuegos y estableció las bases del platformer moderno.",
    puntuacion: 5,
    genero: "Plataformas",
    desarrollador: "Nintendo",
    precio: 89.99,
    precioOriginal: 119.99,
    stock: 15,
    estado: "Excelente",
    imagen: "https://images.unsplash.com/photo-1602620502036-e52519d58d92?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdXBlciUyMG1hcmlvJTIwYnJvcyUyMGdhbWV8ZW58MXx8fHwxNzYwMjc5OTU5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
  },
  {
    id: "zelda-alttp-001",
    titulo: "The Legend of Zelda: A Link to the Past",
    año: 1991,
    consola: "SNES",
    descripcion: "Una aventura épica que perfeccionó la fórmula de Zelda con dos mundos interconectados.",
    puntuacion: 5,
    genero: "Aventura",
    desarrollador: "Nintendo",
    precio: 159.99,
    precioOriginal: 199.99,
    stock: 7,
    estado: "Excelente",
    imagen: "https://images.unsplash.com/photo-1661110441048-42686f1785af?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx6ZWxkYSUyMGxpbmslMjBwYXN0JTIwZ2FtZXxlbnwxfHx8fDE3NjAyNzk5NTl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
  },
  {
    id: "sf2-001",
    titulo: "Street Fighter II",
    año: 1991,
    consola: "SNES",
    descripcion: "El juego de lucha que definió el género y creó la comunidad competitiva que conocemos hoy.",
    puntuacion: 5,
    genero: "Lucha",
    desarrollador: "Capcom",
    precio: 129.99,
    precioOriginal: 159.99,
    stock: 4,
    estado: "Muy Bueno",
    imagen: "https://images.unsplash.com/photo-1666179536100-411a7a80a167?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHJlZXQlMjBmaWdodGVyJTIwYXJjYWRlfGVufDF8fHx8MTc2MDI3OTk1OXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
  },
  {
    id: "ff7-001",
    titulo: "Final Fantasy VII",
    año: 1997,
    consola: "PlayStation",
    descripcion: "El RPG que llevó los JRPGs al mainstream occidental con una historia inolvidable.",
    puntuacion: 5,
    genero: "RPG",
    desarrollador: "Square",
    precio: 199.99,
    precioOriginal: 249.99,
    stock: 2,
    estado: "Excelente",
    imagen: "https://images.unsplash.com/photo-1560419180-3aac76a035b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaW5hbCUyMGZhbnRhc3klMjBnYW1lfGVufDF8fHx8MTc2MDI3OTk2MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
  },
  {
    id: "sonic-001",
    titulo: "Sonic the Hedgehog",
    año: 1991,
    consola: "Genesis",
    descripcion: "La mascota de Sega que competía con Mario con velocidad y actitud rebelde.",
    puntuacion: 4,
    genero: "Plataformas",
    desarrollador: "Sega",
    precio: 79.99,
    precioOriginal: 99.99,
    stock: 10,
    estado: "Bueno",
    imagen: "https://images.unsplash.com/photo-1597840900578-2c0798e868c3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzb25pYyUyMGhlZGdlaG9nJTIwZ2FtZXxlbnwxfHx8fDE3NjAyNzk5NjB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
  },
  {
    id: "pacman-001",
    titulo: "Pac-Man",
    año: 1980,
    consola: "Arcade",
    descripcion: "El icono cultural que trascendió los videojuegos y se convirtió en fenómeno mundial.",
    puntuacion: 5,
    genero: "Arcade",
    desarrollador: "Namco",
    precio: 299.99,
    precioOriginal: 399.99,
    stock: 1,
    estado: "Coleccionista",
    imagen: "https://images.unsplash.com/photo-1640972040132-28b62b6b3718?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYWNtYW4lMjBhcmNhZGUlMjBnYW1lfGVufDF8fHx8MTc2MDI3OTk2MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
  }
];

interface JuegosSectionProps {
  onViewCatalog?: () => void;
}

export function JuegosSection({ onViewCatalog }: JuegosSectionProps) {
  const { addToCart } = useCart();

  const handleAddToCart = (juego: typeof juegosMiticos[0]) => {
    addToCart({
      id: juego.id,
      nombre: juego.titulo,
      precio: juego.precio,
      imagen: juego.imagen,
      tipo: 'juego'
    });
    toast.success(`${juego.titulo} agregado al carrito`);
  };

  return (
    <section id="juegos" className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Juegos Clásicos en Venta</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Cartuchos originales, discos en perfecto estado y ediciones de coleccionista. 
            Todos probados y funcionando al 100%.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {juegosMiticos.map((juego, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow overflow-hidden">
              {/* Game Image */}
              <div className="relative aspect-video overflow-hidden bg-muted">
                <ImageWithFallback
                  src={juego.imagen}
                  alt={juego.titulo}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                />
                {juego.stock < 5 && (
                  <Badge className="absolute top-2 left-2 bg-red-500">
                    Solo {juego.stock}
                  </Badge>
                )}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="absolute top-2 right-2 h-8 w-8 p-0 bg-background/80 backdrop-blur-sm hover:bg-background"
                >
                  <Heart className="h-4 w-4" />
                </Button>
              </div>

              <CardHeader className="relative">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg mb-2">{juego.titulo}</CardTitle>
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{juego.año}</span>
                      <Badge variant="outline" className="text-xs">
                        {juego.consola}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {[...Array(juego.puntuacion)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
                <CardDescription className="text-sm">
                  {juego.descripcion}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{juego.desarrollador}</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {juego.genero}
                  </Badge>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{juego.estado}</Badge>
                  <span className="text-xs text-muted-foreground">• Stock: {juego.stock}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold">S/ {juego.precio}</span>
                      <span className="text-sm text-muted-foreground line-through">
                        S/ {juego.precioOriginal}
                      </span>
                    </div>
                    <span className="text-xs text-green-600">
                      Ahorras S/ {(juego.precioOriginal - juego.precio).toFixed(2)}
                    </span>
                  </div>
                </div>

                <Button 
                  className="w-full" 
                  size="sm"
                  onClick={() => handleAddToCart(juego)}
                  disabled={juego.stock === 0}
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Añadir al Carrito
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* View Catalog Button */}
        <div className="mt-12 text-center">
          <Button 
            size="lg" 
            variant="outline"
            onClick={onViewCatalog}
            className="group"
          >
            Ver Catálogo Completo
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
          <p className="text-sm text-muted-foreground mt-3">
            Más de 100+ juegos retro disponibles
          </p>
        </div>
      </div>
    </section>
  );
}