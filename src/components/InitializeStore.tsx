import { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Loader2, Database } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { toast } from 'sonner@2.0.3';

export function InitializeStore() {
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-0af3b0f0`;

  useEffect(() => {
    checkProducts();
  }, []);

  const checkProducts = async () => {
    try {
      const response = await fetch(`${serverUrl}/products`);
      if (response.ok) {
        const data = await response.json();
        if (data.products && data.products.length > 0) {
          setInitialized(true);
        }
      }
    } catch (error) {
      console.error('Error checking products:', error);
    } finally {
      setChecking(false);
    }
  };

  const seedProducts = async () => {
    setLoading(true);
    try {
      // Create admin user first
      const adminResponse = await fetch(`${serverUrl}/create-admin`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (adminResponse.ok) {
        const adminData = await adminResponse.json();
        console.log('Admin user:', adminData);
      }

      // Then seed products
      const response = await fetch(`${serverUrl}/seed-products`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        toast.success(`¡${data.count} productos agregados exitosamente!`);
        toast.info('Admin: admin@gamevault.com / admin123', { duration: 10000 });
        setInitialized(true);
      } else {
        toast.error('Error al inicializar productos');
      }
    } catch (error) {
      toast.error('Error al inicializar productos');
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return null;
  }

  if (initialized) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-6 w-6" />
            Inicializar Game Vault
          </CardTitle>
          <CardDescription>
            La tienda está vacía. ¿Deseas cargar productos de demostración?
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Esto agregará una colección de consolas y juegos retro clásicos para que puedas 
            explorar todas las funcionalidades de Game Vault.
          </p>
          
          <Button 
            onClick={seedProducts} 
            disabled={loading}
            className="w-full"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Cargando productos...
              </>
            ) : (
              'Cargar Productos de Demostración'
            )}
          </Button>

          <div className="text-xs text-center text-muted-foreground space-y-1">
            <p>Esto también creará una cuenta de administrador:</p>
            <p className="font-mono bg-muted px-2 py-1 rounded">
              admin@gamevault.com / admin123
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
