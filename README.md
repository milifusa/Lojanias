# Lojanías Web

Nueva tienda independiente de Lojanías. El diseño replica el sitio público
actual, mientras la infraestructura se migra de Shopify a Vercel y Supabase.
Shopify debe permanecer activo hasta validar catálogo, pedidos, pagos y SEO.

## Tecnología

- Next.js y TypeScript
- Vercel para publicación
- Supabase para base de datos, autenticación e imágenes
- Proveedor de pagos de Ecuador por definir

## Desarrollo local

1. Copia `.env.example` como `.env.local`.
2. Añade las credenciales del proyecto de Supabase.
3. Ejecuta `npm run dev`.

La tienda queda disponible en `http://localhost:3000`.

## Base de datos

La primera migración está en
`supabase/migrations/202609090001_initial_store.sql`. Incluye productos,
variantes, categorías, imágenes, blog, clientes, pedidos y configuración, con
políticas RLS para separar contenido público y administración.

## Respaldo de Shopify

Ejecuta `npm run export:shopify` mientras Shopify siga activo. Esto guarda una
copia fechada de los productos y variantes públicos en `data/shopify`.

Las imágenes utilizadas por la portada ya están dentro del repositorio para
que la nueva página no dependa del CDN de Shopify.

## Siguiente entrega

- Importador completo del catálogo a Supabase.
- Rutas de catálogo y detalle de producto.
- Carrito y checkout.
- Panel administrativo protegido.
- Migración de páginas y artículos.
- Integración de pagos y pedidos.
- Sitemap, datos estructurados y redirecciones desde Shopify.
