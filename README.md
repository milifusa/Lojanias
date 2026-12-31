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

### Verificar la actualización del catálogo

Ejecuta `npm run lint` y `npm run test:catalog`. La segunda comprobación compila y ejecuta una versión de producción con un servidor local que simula Supabase; no utiliza ni modifica la base de datos real.

La prueba comprueba cambios de nombre, precio, fotografía y dirección sin recompilar, además de borradores, productos archivados, un catálogo vacío y errores de conexión. Revisa portada, catálogo, categorías, buscador y ficha de producto. Las variables de Supabase de prueba solo se aplican a los procesos de esta comprobación; para publicar, Vercel debe realizar una compilación nueva con las variables del proyecto real.

El menú Catálogo separa Productos (cafés y accesorios) de Servicios de tostaduría (tostado, molido, trillado y enfundado/empacado). La categoría del administrador determina dónde aparece cada registro y se conserva su estado de publicación.

Al crear o editar un registro, el selector **Mostrar en** permite elegir **Productos** o **Tostaduría**. En Productos se conserva la categoría Café Lojanías, Accesorios o la categoría existente. El listado del administrador indica la ubicación de cada registro. Esta elección utiliza el campo de categoría actual, sin migraciones ni cambios masivos de datos.

### Actualización automática

La tienda incluye sincronización automática mediante `/api/live-status`:

- **Cambios del catálogo, secciones, blog o ajustes:** las pestañas abiertas detectan cambios publicados en pocos segundos (y de inmediato entre pestañas del mismo navegador) y refrescan la vista sin esperar una nueva publicación del código.
- **Nueva versión publicada (GitHub/Vercel):** las páginas abiertas detectan el cambio de versión y se recargan automáticamente. Si hay un formulario con cambios sin guardar (por ejemplo en el administrador o en el checkout), se muestra un aviso para actualizar sin perder lo escrito.

## Base de datos y administración

Las migraciones de `supabase/migrations` incluyen productos, variantes,
categorías, una imagen principal por producto, secciones del sitio, blog,
clientes, pedidos, configuración, autenticación y políticas RLS.

Después de crear el proyecto de Supabase:

1. Ejecuta las cuatro migraciones en orden.
2. Crea el usuario administrador en Authentication.
3. Asigna su perfil con `update public.profiles set role = 'admin' where id = '<ID>';`.
4. Completa `.env.local` y ejecuta `npm run import:supabase`.

El acceso queda en `http://localhost:3000/admin/login`. Desde el panel se pueden
editar productos, precio, inventario, fotografía principal, portada, páginas,
artículos, imágenes, pedidos, datos del negocio y SEO.

## Respaldo de Shopify

Ejecuta `npm run export:shopify` mientras Shopify siga activo. Esto guarda una
copia fechada de los productos y variantes públicos en `data/shopify`.

Las imágenes utilizadas por la portada ya están dentro del repositorio para
que la nueva página no dependa del CDN de Shopify.

## Estado actual

- Importador del catálogo y las 21 imágenes a Supabase.
- Catálogo, categorías y 21 páginas de producto sin depender de Shopify.
- Carrito local y rutas de contacto, menú, empresas, blog, búsqueda y cuenta.
- Panel administrativo protegido con Supabase Auth.
- Editor de productos, contenido, blog, biblioteca, pedidos y configuración.
- Checkout con transferencia bancaria o pago al retirar, retiro programado y entrega.

## Pendiente antes de sustituir Shopify

- Conectar el proyecto real de Supabase y ejecutar la importación.
- Integración de pagos y pedidos.
- Sitemap, datos estructurados y redirecciones desde Shopify.
