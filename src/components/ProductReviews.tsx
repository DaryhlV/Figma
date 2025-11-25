import { useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { toast } from 'sonner@2.0.3';
import { projectId } from '../utils/supabase/info';
import { Star, Loader2, MessageSquare } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Separator } from './ui/separator';

interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comentario: string;
  fecha: string;
}

interface ProductReviewsProps {
  productId: string;
}

export function ProductReviews({ productId }: ProductReviewsProps) {
  const { user, accessToken } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  
  const [newReview, setNewReview] = useState({
    rating: 5,
    comentario: '',
  });

  const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-0af3b0f0`;

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const fetchReviews = async () => {
    try {
      const response = await fetch(`${serverUrl}/reviews/product/${productId}`);
      
      if (response.ok) {
        const data = await response.json();
        setReviews(data.reviews);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Debes iniciar sesión para dejar una reseña');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${serverUrl}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          productId,
          rating: newReview.rating,
          comentario: newReview.comentario,
        }),
      });

      if (response.ok) {
        toast.success('¡Reseña enviada!');
        setNewReview({ rating: 5, comentario: '' });
        setShowForm(false);
        fetchReviews();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Error al enviar reseña');
      }
    } catch (error) {
      toast.error('Error al enviar reseña');
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  const renderStars = (rating: number, interactive: boolean = false, onRate?: (rating: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => interactive && onRate?.(star)}
            disabled={!interactive}
            className={interactive ? 'cursor-pointer hover:scale-110 transition-transform' : ''}
          >
            <Star
              className={`h-5 w-5 ${
                star <= rating
                  ? 'fill-yellow-500 text-yellow-500'
                  : 'text-muted-foreground'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Reviews Summary */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Reseñas de Clientes
              </CardTitle>
              <CardDescription>
                {reviews.length} {reviews.length === 1 ? 'reseña' : 'reseñas'}
              </CardDescription>
            </div>
            
            {reviews.length > 0 && (
              <div className="text-center">
                <div className="flex items-center gap-2">
                  {renderStars(Math.round(averageRating))}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {averageRating.toFixed(1)} de 5
                </p>
              </div>
            )}
          </div>
        </CardHeader>
        
        {!showForm && (
          <CardContent>
            <Button 
              onClick={() => setShowForm(true)}
              variant="outline"
              className="w-full"
            >
              Escribir una Reseña
            </Button>
          </CardContent>
        )}
      </Card>

      {/* Review Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Nueva Reseña</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submitReview} className="space-y-4">
              <div className="space-y-2">
                <Label>Calificación</Label>
                {renderStars(newReview.rating, true, (rating) => 
                  setNewReview({ ...newReview, rating })
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="comentario">Comentario</Label>
                <Textarea
                  id="comentario"
                  value={newReview.comentario}
                  onChange={(e) => setNewReview({ ...newReview, comentario: e.target.value })}
                  placeholder="Comparte tu experiencia con este producto..."
                  rows={4}
                  required
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    'Publicar Reseña'
                  )}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowForm(false)}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : reviews.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
            <p className="text-muted-foreground">No hay reseñas aún</p>
            <p className="text-sm text-muted-foreground mt-1">
              Sé el primero en dejar una reseña
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reviews.map((review, index) => (
            <div key={review.id}>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <Avatar>
                      <AvatarFallback>
                        {review.userName?.charAt(0).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{review.userName}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(review.fecha).toLocaleDateString('es-ES', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </p>
                        </div>
                        {renderStars(review.rating)}
                      </div>
                      
                      <p className="text-sm">{review.comentario}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              {index < reviews.length - 1 && <Separator />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
