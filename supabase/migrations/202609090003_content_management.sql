create table public.site_sections (
  key text primary key,
  label text not null,
  title text not null default '',
  body text not null default '',
  image_path text,
  button_label text,
  button_href text,
  extra jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create trigger site_sections_set_updated_at before update on public.site_sections
for each row execute function public.set_updated_at();

alter table public.site_sections enable row level security;

create policy "Site sections are public" on public.site_sections
for select using (true);

create policy "Admins manage site sections" on public.site_sections for all
using (public.is_admin()) with check (public.is_admin());

create unique index product_media_one_position
on public.product_media(product_id, position);

insert into public.site_sections
  (key, label, title, body, image_path, button_label, button_href)
values
  ('home.hero', 'Portada principal', 'Café de Loja, tostado en origen', 'Café arábica de altura, seleccionado a mano y tostado en origen.', 'site/hero-cafeteria-desktop.jpg', 'Comprar café', '/collections/cafe-lojanias'),
  ('home.story', 'Historia familiar', 'Café de Loja con una historia que se saborea', 'En Quilanga, Miguel Castillo aprendió que cada buen café empieza mucho antes de la taza: en la selección de las cerezas, el cuidado del proceso y la experiencia transmitida por su familia.\n\nEsa tradición vive hoy en Lojanías. Trabajamos café 100% arábica de altura, seleccionado a mano y tostado en origen para conservar su aroma, su carácter y la identidad de Loja.\n\nCada compra apoya una historia familiar y lleva a tu mesa un café hecho con conocimiento, paciencia y respeto por su origen.', 'site/miguel-castillo-lojanias.jpg', 'Conoce nuestra historia', '/blogs/noticias/la-historia-de-miguel-castillo-y-la-tradicion-cafetera-de-quilanga'),
  ('home.visit', 'Visita la cafetería', 'Prueba Lojanías en su lugar de origen', 'Conoce métodos de extracción, el aroma del café recién tostado y la hospitalidad lojana.', 'site/hero-cafeteria-desktop.jpg', 'Ver menú', '/pages/menu-de-cafeteria'),
  ('page.menu', 'Menú de cafetería', 'Menú de cafetería', 'Café, bebidas, postres y opciones para compartir en Lojanías.', 'site/hero-cafeteria-desktop.jpg', null, null),
  ('page.contact', 'Contacto', 'Hablemos de café', 'Visítanos en Loja o escríbenos para pedidos y consultas.', 'site/familia-lojanias.png', 'Escribir por WhatsApp', 'https://wa.me/593981949036'),
  ('page.business', 'Empresas y eventos', 'Café para empresas, productores y eventos', 'Soluciones de café para oficinas, hoteles, regalos corporativos, productores y celebraciones.', 'site/servicios-tostaduria.jpg', 'Solicitar propuesta', 'https://wa.me/593981949036');

insert into public.blog_posts
  (title, slug, excerpt, body, cover_image_path, cover_alt, is_published, published_at)
values
  ('Lojanías en la Ruta del Café de Loja', 'lojanias-en-la-ruta-del-cafe-de-loja', 'Descubre por qué Lojanías forma parte de la Ruta del Café de Loja y las experiencias que puedes disfrutar en nuestra cafetería.', '', 'blog/ruta-cafe-loja.jpg', 'Lojanías en la Ruta del Café de Loja', true, now()),
  ('Tostado, molido y empacado: servicios para productores de café', 'tostado-molido-y-empacado-servicios-para-productores-de-cafe', 'Conoce los servicios para productores que necesitan trillado, tostado, molido o empacado.', '', 'blog/servicios-tostaduria.jpg', 'Servicios de tostaduría Lojanías', true, now()),
  ('Café de Loja: identidad, origen y cultura en cada taza', 'cafe-de-loja-identidad-origen-y-cultura-en-cada-taza', 'El café de Loja conecta territorio, productores, cafeterías y visitantes alrededor de una experiencia con identidad local.', '', 'blog/origen-cafe-loja.jpg', 'Origen del café de Loja', true, now()),
  ('Cómo conservar el café para proteger su aroma y sabor', 'como-conservar-el-cafe-para-proteger-su-aroma-y-sabor', 'Consejos sencillos para proteger el café del aire, la humedad, el calor y la luz.', '', 'blog/cafe-gourmet-400g.png', 'Empaque de café Lojanías', true, now()),
  ('V60, Chemex, AeroPress o prensa francesa: ¿qué método elegir?', 'v60-chemex-aeropress-o-prensa-francesa-que-metodo-elegir', 'Compara cuerpo, claridad y facilidad de preparación para encontrar tu método ideal.', '', 'blog/v60-hario.png', 'Método V60 para preparar café', true, now()),
  ('Por qué el café 100% arábica de Loja es uno de los mejores del mundo', 'por-que-el-cafe-100-arabica-de-loja-es-uno-de-los-mejores-del-mundo', 'Altura, clima, variedades y conocimiento local se unen en una taza de gran carácter.', '', 'blog/origen-cafe-loja.jpg', 'Café arábica de Loja', true, now()),
  ('La historia de Miguel Castillo y la tradición cafetera de Quilanga', 'la-historia-de-miguel-castillo-y-la-tradicion-cafetera-de-quilanga', 'Una historia familiar que empieza en las montañas de Quilanga y continúa en cada taza Lojanías.', '', 'blog/miguel-castillo-lojanias.jpg', 'Miguel Castillo y café Lojanías', true, now()),
  ('Cómo preparar una taza de café perfecta en casa', 'como-preparar-una-taza-de-cafe-perfecta-en-casa-metodos-sencillos-y-resultados-profesionales', 'Proporción, molienda, temperatura y tiempo: cuatro decisiones que transforman el resultado.', '', 'blog/familia-lojanias.png', 'Familia Lojanías preparando café', true, now());
