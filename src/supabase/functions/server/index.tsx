import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";
import { sampleProducts } from "./seed_products.tsx";

const app = new Hono();

// Create Supabase clients
const getServiceClient = () => createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

const getAnonClient = () => createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_ANON_KEY')!,
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Auth middleware
async function requireAuth(c: any, next: () => Promise<void>) {
  const accessToken = c.req.header('Authorization')?.split(' ')[1];
  if (!accessToken) {
    return c.json({ error: 'Unauthorized - No token provided' }, 401);
  }
  
  const supabase = getServiceClient();
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  
  if (error || !user) {
    return c.json({ error: 'Unauthorized - Invalid token' }, 401);
  }
  
  c.set('userId', user.id);
  c.set('userEmail', user.email);
  await next();
}

// Helper to check if user is admin
async function isAdmin(userId: string): Promise<boolean> {
  const userProfile = await kv.get(`user_profile_${userId}`);
  return userProfile?.rol === 'admin';
}

// ============ AUTH ROUTES ============

// Sign up new user
app.post("/make-server-0af3b0f0/auth/signup", async (c) => {
  try {
    const { email, password, nombre, rol = 'comprador' } = await c.req.json();
    
    if (!email || !password || !nombre) {
      return c.json({ error: 'Email, password y nombre son requeridos' }, 400);
    }

    const supabase = getServiceClient();
    
    // Create user in Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { nombre },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log('Error creating user in Supabase Auth:', error);
      return c.json({ error: error.message }, 400);
    }

    // Save user profile in KV store
    await kv.set(`user_profile_${data.user.id}`, {
      id: data.user.id,
      email,
      nombre,
      rol, // admin, vendedor, comprador
      fechaRegistro: new Date().toISOString(),
    });

    return c.json({ 
      message: 'Usuario registrado exitosamente',
      userId: data.user.id 
    });
  } catch (error) {
    console.log('Error in signup route:', error);
    return c.json({ error: 'Error al registrar usuario' }, 500);
  }
});

// ============ USER ROUTES ============

// Get user profile
app.get("/make-server-0af3b0f0/user/profile", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const profile = await kv.get(`user_profile_${userId}`);
    
    if (!profile) {
      return c.json({ error: 'Perfil no encontrado' }, 404);
    }

    return c.json({ profile });
  } catch (error) {
    console.log('Error fetching user profile:', error);
    return c.json({ error: 'Error al obtener perfil' }, 500);
  }
});

// Update user profile
app.put("/make-server-0af3b0f0/user/profile", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const { nombre, direccion, telefono } = await c.req.json();
    
    const currentProfile = await kv.get(`user_profile_${userId}`);
    if (!currentProfile) {
      return c.json({ error: 'Perfil no encontrado' }, 404);
    }

    const updatedProfile = {
      ...currentProfile,
      nombre: nombre || currentProfile.nombre,
      direccion: direccion || currentProfile.direccion,
      telefono: telefono || currentProfile.telefono,
    };

    await kv.set(`user_profile_${userId}`, updatedProfile);
    return c.json({ profile: updatedProfile });
  } catch (error) {
    console.log('Error updating user profile:', error);
    return c.json({ error: 'Error al actualizar perfil' }, 500);
  }
});

// ============ PRODUCT ROUTES ============

// Get all products with filters
app.get("/make-server-0af3b0f0/products", async (c) => {
  try {
    const consola = c.req.query('consola');
    const genero = c.req.query('genero');
    const condicion = c.req.query('condicion');
    const rareza = c.req.query('rareza');
    const search = c.req.query('search')?.toLowerCase();

    // Get all products
    const allProducts = await kv.getByPrefix('product_');
    let products = allProducts;

    // Apply filters
    if (consola) {
      products = products.filter((p: any) => p.consola === consola);
    }
    if (genero) {
      products = products.filter((p: any) => p.genero === genero);
    }
    if (condicion) {
      products = products.filter((p: any) => p.condicion === condicion);
    }
    if (rareza) {
      products = products.filter((p: any) => p.rareza === rareza);
    }
    if (search) {
      products = products.filter((p: any) => 
        p.nombre.toLowerCase().includes(search) ||
        p.descripcion?.toLowerCase().includes(search)
      );
    }

    return c.json({ products });
  } catch (error) {
    console.log('Error fetching products:', error);
    return c.json({ error: 'Error al obtener productos' }, 500);
  }
});

// Get single product
app.get("/make-server-0af3b0f0/products/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const product = await kv.get(`product_${id}`);
    
    if (!product) {
      return c.json({ error: 'Producto no encontrado' }, 404);
    }

    return c.json({ product });
  } catch (error) {
    console.log('Error fetching product:', error);
    return c.json({ error: 'Error al obtener producto' }, 500);
  }
});

// Create product (Admin only)
app.post("/make-server-0af3b0f0/products", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    
    if (!await isAdmin(userId)) {
      return c.json({ error: 'Acceso denegado - Solo administradores' }, 403);
    }

    const productData = await c.req.json();
    const productId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const product = {
      id: productId,
      ...productData,
      fechaCreacion: new Date().toISOString(),
    };

    await kv.set(`product_${productId}`, product);
    return c.json({ product }, 201);
  } catch (error) {
    console.log('Error creating product:', error);
    return c.json({ error: 'Error al crear producto' }, 500);
  }
});

// Update product (Admin only)
app.put("/make-server-0af3b0f0/products/:id", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    
    if (!await isAdmin(userId)) {
      return c.json({ error: 'Acceso denegado - Solo administradores' }, 403);
    }

    const id = c.req.param('id');
    const updates = await c.req.json();
    
    const product = await kv.get(`product_${id}`);
    if (!product) {
      return c.json({ error: 'Producto no encontrado' }, 404);
    }

    const updatedProduct = { ...product, ...updates };
    await kv.set(`product_${id}`, updatedProduct);
    
    return c.json({ product: updatedProduct });
  } catch (error) {
    console.log('Error updating product:', error);
    return c.json({ error: 'Error al actualizar producto' }, 500);
  }
});

// ============ ORDER ROUTES ============

// Create order
app.post("/make-server-0af3b0f0/orders", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const { items, metodoPago, direccionEnvio } = await c.req.json();

    if (!items || items.length === 0) {
      return c.json({ error: 'El carrito está vacío' }, 400);
    }

    const orderId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Calculate totals
    const subtotal = items.reduce((sum: number, item: any) => 
      sum + (item.precio * item.cantidad), 0);
    const impuestos = subtotal * 0.18; // 18% tax
    const envio = subtotal > 100 ? 0 : 10; // Free shipping over $100
    const total = subtotal + impuestos + envio;

    const order = {
      id: orderId,
      userId,
      items,
      subtotal,
      impuestos,
      envio,
      total,
      metodoPago,
      direccionEnvio,
      estado: 'pendiente', // pendiente, procesando, enviado, entregado, cancelado
      fecha: new Date().toISOString(),
    };

    await kv.set(`order_${orderId}`, order);
    
    // Add to user's order history
    const userOrders = await kv.get(`user_orders_${userId}`) || [];
    userOrders.unshift(orderId);
    await kv.set(`user_orders_${userId}`, userOrders);

    return c.json({ order }, 201);
  } catch (error) {
    console.log('Error creating order:', error);
    return c.json({ error: 'Error al crear pedido' }, 500);
  }
});

// Get user's orders
app.get("/make-server-0af3b0f0/orders", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const orderIds = await kv.get(`user_orders_${userId}`) || [];
    
    const orders = [];
    for (const orderId of orderIds) {
      const order = await kv.get(`order_${orderId}`);
      if (order) orders.push(order);
    }

    return c.json({ orders });
  } catch (error) {
    console.log('Error fetching orders:', error);
    return c.json({ error: 'Error al obtener pedidos' }, 500);
  }
});

// Get single order
app.get("/make-server-0af3b0f0/orders/:id", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const orderId = c.req.param('id');
    
    const order = await kv.get(`order_${orderId}`);
    
    if (!order) {
      return c.json({ error: 'Pedido no encontrado' }, 404);
    }

    // Check if user owns this order or is admin
    if (order.userId !== userId && !await isAdmin(userId)) {
      return c.json({ error: 'Acceso denegado' }, 403);
    }

    return c.json({ order });
  } catch (error) {
    console.log('Error fetching order:', error);
    return c.json({ error: 'Error al obtener pedido' }, 500);
  }
});

// Update order status (Admin only)
app.put("/make-server-0af3b0f0/orders/:id/status", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    
    if (!await isAdmin(userId)) {
      return c.json({ error: 'Acceso denegado - Solo administradores' }, 403);
    }

    const orderId = c.req.param('id');
    const { estado } = await c.req.json();
    
    const order = await kv.get(`order_${orderId}`);
    if (!order) {
      return c.json({ error: 'Pedido no encontrado' }, 404);
    }

    order.estado = estado;
    await kv.set(`order_${orderId}`, order);
    
    return c.json({ order });
  } catch (error) {
    console.log('Error updating order status:', error);
    return c.json({ error: 'Error al actualizar estado del pedido' }, 500);
  }
});

// ============ REVIEW ROUTES ============

// Create review
app.post("/make-server-0af3b0f0/reviews", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const userEmail = c.get('userEmail');
    const { productId, rating, comentario } = await c.req.json();

    if (!productId || !rating) {
      return c.json({ error: 'productId y rating son requeridos' }, 400);
    }

    const reviewId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Get user profile for name
    const userProfile = await kv.get(`user_profile_${userId}`);
    
    const review = {
      id: reviewId,
      productId,
      userId,
      userName: userProfile?.nombre || userEmail,
      rating,
      comentario,
      fecha: new Date().toISOString(),
    };

    await kv.set(`review_${reviewId}`, review);
    
    // Add to product's reviews
    const productReviews = await kv.get(`product_reviews_${productId}`) || [];
    productReviews.unshift(reviewId);
    await kv.set(`product_reviews_${productId}`, productReviews);

    return c.json({ review }, 201);
  } catch (error) {
    console.log('Error creating review:', error);
    return c.json({ error: 'Error al crear reseña' }, 500);
  }
});

// Get product reviews
app.get("/make-server-0af3b0f0/reviews/product/:productId", async (c) => {
  try {
    const productId = c.req.param('productId');
    const reviewIds = await kv.get(`product_reviews_${productId}`) || [];
    
    const reviews = [];
    for (const reviewId of reviewIds) {
      const review = await kv.get(`review_${reviewId}`);
      if (review) reviews.push(review);
    }

    return c.json({ reviews });
  } catch (error) {
    console.log('Error fetching reviews:', error);
    return c.json({ error: 'Error al obtener reseñas' }, 500);
  }
});

// ============ ADMIN ANALYTICS ROUTES ============

// Get dashboard analytics
app.get("/make-server-0af3b0f0/admin/analytics", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    
    if (!await isAdmin(userId)) {
      return c.json({ error: 'Acceso denegado - Solo administradores' }, 403);
    }

    // Get all orders
    const allOrders = await kv.getByPrefix('order_');
    
    // Calculate metrics
    const totalVentas = allOrders.reduce((sum: number, order: any) => 
      sum + (order.total || 0), 0);
    
    const totalPedidos = allOrders.length;
    
    const pedidosPorEstado = allOrders.reduce((acc: any, order: any) => {
      acc[order.estado] = (acc[order.estado] || 0) + 1;
      return acc;
    }, {});

    // Get all products
    const allProducts = await kv.getByPrefix('product_');
    const totalProductos = allProducts.length;

    // Calculate popular products
    const productSales: any = {};
    allOrders.forEach((order: any) => {
      order.items?.forEach((item: any) => {
        productSales[item.id] = (productSales[item.id] || 0) + item.cantidad;
      });
    });

    const popularProducts = Object.entries(productSales)
      .sort(([, a]: any, [, b]: any) => b - a)
      .slice(0, 5)
      .map(([id, ventas]) => ({ productId: id, ventas }));

    // Get all users
    const allUsers = await kv.getByPrefix('user_profile_');
    const totalUsuarios = allUsers.length;

    // Sales by month (last 6 months)
    const ventasPorMes: any = {};
    allOrders.forEach((order: any) => {
      const fecha = new Date(order.fecha);
      const mes = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
      ventasPorMes[mes] = (ventasPorMes[mes] || 0) + order.total;
    });

    return c.json({
      analytics: {
        totalVentas,
        totalPedidos,
        totalProductos,
        totalUsuarios,
        pedidosPorEstado,
        popularProducts,
        ventasPorMes,
      }
    });
  } catch (error) {
    console.log('Error fetching analytics:', error);
    return c.json({ error: 'Error al obtener analíticas' }, 500);
  }
});

// Get all orders (Admin only)
app.get("/make-server-0af3b0f0/admin/orders", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    
    if (!await isAdmin(userId)) {
      return c.json({ error: 'Acceso denegado - Solo administradores' }, 403);
    }

    const allOrders = await kv.getByPrefix('order_');
    return c.json({ orders: allOrders });
  } catch (error) {
    console.log('Error fetching all orders:', error);
    return c.json({ error: 'Error al obtener pedidos' }, 500);
  }
});

// ============ PAYMENT MOCK ROUTES ============

// Process payment (Mock)
app.post("/make-server-0af3b0f0/payments/process", requireAuth, async (c) => {
  try {
    const { orderId, metodoPago, detallesPago } = await c.req.json();

    // This is a MOCK payment processor
    // In production, you would integrate with real payment gateways
    
    const paymentId = `PAY_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const payment = {
      id: paymentId,
      orderId,
      metodoPago, // paypal, yape, plin, tarjeta
      detallesPago,
      estado: 'completado', // Mock: always successful
      fecha: new Date().toISOString(),
    };

    await kv.set(`payment_${paymentId}`, payment);
    
    // Update order status
    const order = await kv.get(`order_${orderId}`);
    if (order) {
      order.estado = 'procesando';
      order.paymentId = paymentId;
      await kv.set(`order_${orderId}`, order);
    }

    return c.json({ 
      payment,
      message: 'Pago procesado exitosamente (MOCK)' 
    });
  } catch (error) {
    console.log('Error processing payment:', error);
    return c.json({ error: 'Error al procesar pago' }, 500);
  }
});

// Create admin user (for initial setup)
app.post("/make-server-0af3b0f0/create-admin", async (c) => {
  try {
    const supabase = getServiceClient();
    
    // Check if admin already exists
    const adminProfile = await kv.get('admin_user_created');
    if (adminProfile) {
      return c.json({ 
        message: 'Admin already exists',
        email: 'admin@gamevault.com'
      });
    }

    // Create admin user
    const { data, error } = await supabase.auth.admin.createUser({
      email: 'admin@gamevault.com',
      password: 'admin123',
      user_metadata: { nombre: 'Administrador Game Vault' },
      email_confirm: true
    });

    if (error) {
      console.log('Error creating admin:', error);
      return c.json({ error: error.message }, 400);
    }

    // Save admin profile
    await kv.set(`user_profile_${data.user.id}`, {
      id: data.user.id,
      email: 'admin@gamevault.com',
      nombre: 'Administrador Game Vault',
      rol: 'admin',
      fechaRegistro: new Date().toISOString(),
    });

    await kv.set('admin_user_created', true);

    return c.json({ 
      message: 'Admin created successfully',
      email: 'admin@gamevault.com',
      password: 'admin123',
      note: 'Por favor cambia la contraseña después del primer inicio de sesión'
    }, 201);
  } catch (error) {
    console.log('Error creating admin:', error);
    return c.json({ error: 'Error creating admin' }, 500);
  }
});

// Seed products endpoint (for initial setup)
app.post("/make-server-0af3b0f0/seed-products", async (c) => {
  try {
    // Check if products already exist
    const existingProducts = await kv.getByPrefix('product_');
    
    if (existingProducts.length > 0) {
      return c.json({ 
        message: 'Products already exist. Skipping seed.',
        count: existingProducts.length 
      });
    }

    // Seed products
    for (const product of sampleProducts) {
      await kv.set(`product_${product.id}`, product);
    }

    return c.json({ 
      message: 'Products seeded successfully',
      count: sampleProducts.length 
    }, 201);
  } catch (error) {
    console.log('Error seeding products:', error);
    return c.json({ error: 'Error seeding products' }, 500);
  }
});

// Health check endpoint
app.get("/make-server-0af3b0f0/health", (c) => {
  return c.json({ status: "ok", service: "Game Vault API" });
});

Deno.serve(app.fetch);
