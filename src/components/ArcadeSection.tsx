import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Coins, Zap, Trophy, Truck, Shield, RotateCcw } from "lucide-react";

export function ArcadeSection() {
  return (
    <section id="ofertas" className="py-20 bg-gradient-to-r from-purple-900/20 to-blue-900/20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <Badge className="mb-4 bg-yellow-500 text-black">Ofertas Especiales</Badge>
            <h2 className="text-4xl font-bold mb-6">¿Por qué elegir RetroGame Store?</h2>
            <p className="text-xl text-muted-foreground mb-8">
              Somos especialistas en videojuegos retro con más de 15 años de experiencia. 
              Cada producto es cuidadosamente restaurado y probado antes de la venta.
            </p>
            
            <div className="space-y-6 mb-8">
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-green-500/20">
                  <Shield className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Garantía de 30 días</h3>
                  <p className="text-sm text-muted-foreground">
                    Todos los productos incluyen garantía completa
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-500/20">
                  <Truck className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Envío gratis +S/ 175</h3>
                  <p className="text-sm text-muted-foreground">
                    Envío gratuito en todo Perú para pedidos superiores a S/ 175
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-yellow-500/20">
                  <RotateCcw className="h-6 w-6 text-yellow-500" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Devoluciones fáciles</h3>
                  <p className="text-sm text-muted-foreground">
                    ¿No estás satisfecho? Devuélvelo sin preguntas
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                Ver Todas las Ofertas
              </Button>
              <Button size="lg" variant="outline">
                Contactar Soporte
              </Button>
            </div>
          </div>
          
          <div className="relative">
            <Card className="overflow-hidden">
              <div className="aspect-[4/3] overflow-hidden">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1698273300787-f698a50bb250?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhcmNhZGUlMjBnYW1pbmclMjByZXRyb3xlbnwxfHx8fDE3NTg4NDMzNTV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                  alt="Vintage Gaming Collection"
                  className="w-full h-full object-cover"
                />
              </div>
              <CardHeader>
                <CardTitle>Colección Premium</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Tenemos una de las colecciones más grandes de Latinoamérica con productos 
                  cuidadosamente seleccionados y restaurados.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">+2000 productos</span>
                  <span className="text-sm font-semibold">15 años experiencia</span>
                </div>
              </CardContent>
            </Card>
            
            <div className="absolute -top-4 -right-4 bg-red-500 text-white px-4 py-2 rounded-full font-bold transform rotate-12">
              ¡Oferta!
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}