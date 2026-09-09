import Image from "next/image";
import Link from "next/link";
import { Menu, Search, ShoppingBag, UserRound } from "lucide-react";

const products = [
  { name: "Café Gourmet de Origen 400g", price: "$11.00 USD", image: "/images/cafe-gourmet-400g.png", slug: "cafe-gourmet-origen-400g" },
  { name: "Café Gourmet de Origen 200g", price: "$6.00 USD", image: "/images/cafe-gourmet-200g.png", slug: "cafe-gourmet-origen-200g" },
  { name: "Café Especial de 250g", price: "$3.00 USD", image: "/images/cafe-especial-250g.webp", slug: "cafe-especial-250g" },
  { name: "Café Especial de 400g", price: "$5.00 USD", image: "/images/cafe-especial-400g.png", slug: "cafe-especial-400g" },
  { name: "Café Tradicional de 400g", price: "$3.50 USD", image: "/images/cafe-tradicional-400g.png", slug: "cafe-tradicional-400g" },
  { name: "Café Tradicional de 200g", price: "$1.75 USD", image: "/images/cafe-tradicional-200g.png", slug: "cafe-tradicional-200g" },
];

const methods = [
  { title: "V60", text: "Una taza limpia, aromática y precisa.", image: "/images/v60-hario.png", href: "/products/v60-hario", link: "Ver V60 →" },
  { title: "Moka", text: "Intensidad y tradición para todos los días.", image: "/images/moka.png", href: "/products/moka", link: "Ver Moka →" },
  { title: "Prensa francesa", text: "Cuerpo y textura en una preparación sencilla.", image: "/images/prensa-francesa-600ml.png", href: "/products/prensa-francesa-600ml", link: "Ver prensas →" },
  { title: "Muchacho", text: "Un accesorio diferente para explorar el café.", image: "/images/muchacho.png", href: "/products/muchacho", link: "Conocerlo →" },
];

const blogPosts = [
  { title: "Lojanías en la Ruta del Café de Loja", text: "Descubre por qué Lojanías forma parte de la Ruta del Café de Loja y las experiencias que puedes disfrutar en nuestra cafetería.", image: "/images/ruta-cafe-loja.jpg", slug: "lojanias-en-la-ruta-del-cafe-de-loja" },
  { title: "Tostado, molido y empacado: servicios para productores de café", text: "Conoce los servicios disponibles para productores que necesitan trillado, tostado, molido o empacado de su café.", image: "/images/servicios-tostaduria.jpg", slug: "tostado-molido-y-empacado-servicios-para-productores-de-cafe" },
  { title: "Café de Loja: identidad, origen y cultura en cada taza", text: "El café de Loja conecta territorio, productores, cafeterías y visitantes alrededor de una experiencia con identidad local.", image: "/images/origen-cafe-loja.jpg", slug: "cafe-de-loja-identidad-origen-y-cultura-en-cada-taza" },
];

export default function Home() {
  return (
    <main>
      <header className="header">
        <a className="mobile-menu" href="#menu" aria-label="Abrir menú"><Menu size={24} /></a>
        <Link className="logo" href="/" aria-label="Lojanías, inicio"><Image src="/images/logo-lojanias.png" alt="Lojanías Estación Café" width={100} height={100} priority /></Link>
        <nav id="menu" aria-label="Navegación principal">
          <Link href="/">Inicio</Link><a href="/collections/all">Catálogo</a><a href="/pages/contact">Contacto</a><a href="/blogs/noticias">Blog</a><a href="/pages/menu-de-cafeteria">Menú Cafetería</a><a href="/pages/pedidos-mayoristas-y-eventos">Empresas y eventos</a>
        </nav>
        <div className="header-actions"><a href="/search" aria-label="Buscar"><Search /></a><a href="/account" aria-label="Cuenta"><UserRound /></a><a href="/cart" aria-label="Carrito"><ShoppingBag /></a></div>
      </header>

      <section className="home-hero">
        <Image className="hero-image hero-desktop" src="/images/hero-cafeteria-desktop.jpg" alt="Cafetería y café Lojanías" fill priority sizes="100vw" />
        <Image className="hero-image hero-mobile" src="/images/hero-cafeteria-mobile.png" alt="Café Lojanías tostado en origen" fill priority sizes="100vw" />
        <div className="hero-overlay" />
        <div className="hero-content page-width">
          <div className="hero-heading">Café de Loja,<br />tostado en origen</div>
          <p>Café arábica de altura, seleccionado a mano y tostado en origen.</p>
          <a className="shop-button light-button" href="/collections/cafe-lojanias">Comprar café</a>
          <a className="shop-button red-button" href="/pages/menu-de-cafeteria">Ver menú</a>
        </div>
      </section>

      <section className="best-sellers" aria-labelledby="best-sellers-title">
        <h2 id="best-sellers-title">Café Lojanías más vendido</h2>
        <div className="product-grid">
          {products.map((product) => (
            <a className="product-card" href={`/products/${product.slug}`} key={product.slug}>
              <div className="product-picture"><Image src={product.image} alt={product.name} fill sizes="(max-width: 749px) 50vw, 25vw" /></div>
              <div className="product-meta"><h3>{product.name}</h3><span>{product.price}</span></div>
            </a>
          ))}
        </div>
      </section>

      <section className="family-story">
        <Image src="/images/miguel-castillo-lojanias.jpg" alt="Miguel Castillo, fundador de Lojanías" fill sizes="100vw" />
        <div className="family-overlay" />
        <div className="family-content page-width"><div className="family-panel">
          <h2>Café de Loja con una historia que se saborea</h2>
          <p>En Quilanga, Miguel Castillo aprendió que cada buen café empieza mucho antes de la taza: en la selección de las cerezas, el cuidado del proceso y la experiencia transmitida por su familia.<br /><br />Esa tradición vive hoy en Lojanías. Trabajamos café 100% arábica de altura, seleccionado a mano y tostado en origen para conservar su aroma, su carácter y la identidad de Loja.<br /><br />Cada compra apoya una historia familiar y lleva a tu mesa un café hecho con conocimiento, paciencia y respeto por su origen.</p>
          <a className="shop-button light-button" href="/blogs/noticias/la-historia-de-miguel-castillo-y-la-tradicion-cafetera-de-quilanga">Conoce nuestra historia</a>
        </div></div>
      </section>

      <section className="collections page-width">
        <h2>Compra por colección</h2>
        <div className="collection-grid">
          <a href="/collections/cafe-lojanias"><div className="collection-image"><Image src="/images/cafe-gourmet-400g.png" alt="Café Lojanías" fill sizes="33vw" /></div><h3>Café Lojanías</h3></a>
          <a href="/collections/accesorios"><div className="collection-image"><Image src="/images/aceite-coco.png" alt="Aceite de coco disponible en Lojanías" fill sizes="33vw" /></div><h3>Accesorios</h3></a>
          <a href="/collections/servicios-de-tostaduria"><div className="collection-image photo"><Image src="/images/servicios-tostaduria.jpg" alt="Servicios de tostaduría" fill sizes="33vw" /></div><h3>Servicios de tostaduría</h3></a>
        </div>
      </section>

      <div className="lv">
        <section className="lv-sec lv-sec--cream" aria-labelledby="lv-vias"><div className="lv-shell">
          <p className="lv-kicker center">Una marca, tres experiencias</p><h2 className="lv-heading lv-heading--center" id="lv-vias">Vive Lojanías a tu manera</h2><p className="lv-lead lv-lead--center">Del tostado artesanal a la taza servida y las soluciones para grupos, negocios y celebraciones.</p>
          <div className="lv-grid lv-exp">
            <article className="lv-card"><div className="lv-card__media contain"><Image src="/images/cafe-gourmet-400g.png" alt="Café Lojanías tostado en origen" fill sizes="33vw" /><span className="lv-card__number">01</span></div><div className="lv-card__body"><span className="lv-card__tag">Tostadora</span><h3>Café tostado en origen</h3><p>Cafés de altura, tostados con cuidado para conservar su identidad y carácter.</p><a className="lv-link" href="/collections/cafe-lojanias">Explorar café →</a></div></article>
            <article className="lv-card"><div className="lv-card__media"><Image src="/images/hero-cafeteria-desktop.jpg" alt="Experiencia de café Lojanías en Loja" fill sizes="33vw" /><span className="lv-card__number">02</span></div><div className="lv-card__body"><span className="lv-card__tag">Cafetería</span><h3>Una experiencia en Loja</h3><p>Café de especialidad, métodos de extracción y sabores para compartir.</p><a className="lv-link" href="/pages/menu-de-cafeteria">Ver menú →</a></div></article>
            <article className="lv-card"><div className="lv-card__media"><Image src="/images/servicios-tostaduria.jpg" alt="Servicios de tostado y empacado Lojanías" fill sizes="33vw" /><span className="lv-card__number">03</span></div><div className="lv-card__body"><span className="lv-card__tag">Empresas y eventos</span><h3>Café para momentos importantes</h3><p>Soluciones para oficinas, reuniones, regalos corporativos y celebraciones.</p><a className="lv-link" href="/pages/pedidos-mayoristas-y-eventos">Solicitar información →</a></div></article>
          </div>
        </div></section>

        <section className="lv-sec lv-sec--dark" aria-labelledby="lv-process"><div className="lv-shell"><div className="lv-split">
          <div className="lv-split__media"><Image src="/images/origen-cafe-loja.jpg" alt="Café de Loja desde el origen hasta la taza" fill sizes="50vw" /></div>
          <div className="lv-split__content"><p className="lv-kicker">Del origen a la taza</p><h2 className="lv-heading" id="lv-process">Cuidamos cada etapa del café</h2><p className="lv-lead">Una tradición familiar que transforma café de altura en una experiencia con identidad lojana.</p><div className="lv-steps"><article className="lv-step"><h3>Selección</h3><p>Elegimos café arábica de altura y cuidamos la materia prima.</p></article><article className="lv-step"><h3>Tostado</h3><p>Desarrollamos el carácter y los aromas de cada café.</p></article><article className="lv-step"><h3>Molienda</h3><p>Ajustamos la molienda según el método de preparación.</p></article><article className="lv-step"><h3>Preparación</h3><p>Compartimos el café con respeto por su historia.</p></article></div></div>
        </div></div></section>

        <section className="lv-sec lv-sec--white" aria-labelledby="lv-methods"><div className="lv-shell">
          <p className="lv-kicker center">Encuentra tu método</p><h2 className="lv-heading lv-heading--center" id="lv-methods">Prepara el café como más te gusta</h2><p className="lv-lead lv-lead--center">Accesorios reales de nuestro catálogo para convertir cada preparación en un ritual.</p>
          <div className="lv-grid lv-methods">{methods.map((method) => <article className="lv-method" key={method.title}><div className="lv-method__media"><Image src={method.image} alt={method.title} fill sizes="25vw" /></div><div className="lv-method__body"><h3>{method.title}</h3><p>{method.text}</p><a className="lv-link" href={method.href}>{method.link}</a></div></article>)}</div>
        </div></section>

        <section className="lv-sec lv-sec--cream" aria-labelledby="lv-visit"><div className="lv-shell"><div className="lv-visit">
          <div className="lv-visit__media"><Image src="/images/hero-cafeteria-desktop.jpg" alt="Café Lojanías en Loja" fill sizes="55vw" /></div>
          <div className="lv-visit__content"><p className="lv-kicker">Visita nuestra cafetería</p><h2 className="lv-heading" id="lv-visit">Prueba Lojanías en su lugar de origen</h2><p className="lv-lead">Conoce métodos de extracción, el aroma del café recién tostado y la hospitalidad lojana.</p><div className="lv-info"><div><strong>Dirección</strong>Bernardo Valdivieso, entre Catacocha y Leopoldo Palacios · Loja</div><div><strong>Lunes a viernes</strong>09:00–12:00 y 16:00–21:00</div><div><strong>Sábados</strong>16:00–21:00</div><div><strong>Contacto</strong><a className="lv-link" href="https://wa.me/593981949036">+593 98 194 9036</a></div></div><div className="lv-btns"><a className="lv-btn" href="/pages/menu-de-cafeteria">Ver menú</a><a className="lv-btn lv-btn--outline" href="https://www.google.com/maps/search/?api=1&query=Bernardo+Valdivieso+Catacocha+Leopoldo+Palacios+Loja">Cómo llegar</a></div></div>
        </div></div></section>

        <section className="lv-sec lv-sec--wine" aria-labelledby="lv-gifts"><div className="lv-shell"><div className="lv-gift">
          <div className="lv-collage" aria-hidden="true"><div className="lv-collage__main"><Image src="/images/v60-hario.png" alt="" fill sizes="45vw" /></div><div className="lv-collage__small"><Image src="/images/cafe-gourmet-200g.png" alt="" fill sizes="25vw" /></div></div>
          <div><p className="lv-kicker">Kits y experiencias</p><h2 className="lv-heading" id="lv-gifts">Regala una historia que se prepara y se comparte</h2><p className="lv-lead">Combina café Lojanías con un método de preparación o consulta por catas, talleres y regalos corporativos.</p><div className="lv-gift-cards"><div className="lv-mini"><strong>Kit V60</strong>Café y método para una preparación limpia.</div><div className="lv-mini"><strong>Kit prensa</strong>Una opción práctica para compartir varias tazas.</div><div className="lv-mini"><strong>Catas</strong>Experiencias para descubrir aromas y sabores.</div><div className="lv-mini"><strong>Regalos</strong>Opciones para equipos, clientes y ocasiones especiales.</div></div><div className="lv-btns"><a className="lv-btn lv-btn--light" href="/products/v60-hario">Armar un kit</a><a className="lv-btn lv-btn--outline" href="https://wa.me/593981949036?text=Hola%20Lojanias%2C%20quiero%20informacion%20sobre%20catas%2C%20talleres%20o%20regalos">Consultar experiencias</a></div></div>
        </div></div></section>

        <section className="lv-sec lv-sec--white" aria-labelledby="lv-trust"><div className="lv-shell"><div className="lv-proof">
          <div className="lv-proof__media"><Image src="/images/ruta-cafe-loja.jpg" alt="Lojanías en la Ruta del Café de Loja" fill sizes="50vw" /><span className="lv-proof__stamp">RUTA DEL CAFÉ<br />DE LOJA</span></div>
          <div><p className="lv-kicker">Confianza local</p><h2 className="lv-heading" id="lv-trust">Café lojano reconocido y compartido</h2><blockquote>Una experiencia de café con identidad, métodos de extracción y cercanía con su origen.</blockquote><cite>Información basada en la Ruta del Café de la Prefectura de Loja.</cite><div className="lv-btns"><a className="lv-btn" href="https://prefecturaloja.gob.ec/turismo/ruta-del-cafe/etapa-1-cafeterias/">Conocer la Ruta del Café</a><a className="lv-btn lv-btn--outline" href="https://www.instagram.com/lojanias/">Instagram</a></div></div>
        </div></div></section>

        <section className="lv-sec lv-sec--cream" aria-labelledby="lv-b2b"><div className="lv-shell"><div className="lv-b2b">
          <div className="lv-b2b__content"><p className="lv-kicker">Tostamos para negocios y productores</p><h2 className="lv-heading" id="lv-b2b">Tu café, acompañado por la experiencia de Lojanías</h2><p className="lv-lead">Soluciones para pequeños productores, cafeterías, hoteles, oficinas y eventos.</p><ul className="lv-service-list"><li><strong>Tostado</strong>Consulta perfiles y capacidad.</li><li><strong>Molienda</strong>Según el método y la necesidad.</li><li><strong>Trillado</strong>Procesamiento para productores.</li><li><strong>Empacado</strong>Preparación según el peso requerido.</li></ul><div className="lv-btns"><a className="lv-btn" href="/pages/pedidos-mayoristas-y-eventos">Solicitar una propuesta</a><a className="lv-btn lv-btn--outline" href="https://wa.me/593981949036?text=Hola%20Lojanias%2C%20quiero%20informacion%20sobre%20servicios%20de%20tostado">Hablar por WhatsApp</a></div></div>
          <div className="lv-b2b__media"><Image src="/images/servicios-tostaduria.jpg" alt="Servicios de tostado, molienda y empacado de café" fill sizes="50vw" /></div>
        </div></div></section>
      </div>

      <section className="blog-section page-width" aria-labelledby="blog-title"><h2 id="blog-title">Noticias</h2><div className="blog-grid">
        {blogPosts.map((post) => <article key={post.slug}><a className="blog-image" href={`/blogs/noticias/${post.slug}`}><Image src={post.image} alt={post.title} fill sizes="33vw" /></a><div className="blog-body"><h3><a href={`/blogs/noticias/${post.slug}`}>{post.title}</a></h3><p className="blog-date">7 de septiembre de 2026 &nbsp; | &nbsp; Mishu Lojan</p><p>{post.text}</p></div></article>)}
      </div></section>

      <footer><div className="benefits page-width"><h2>¿Por qué elegir Lojanías?</h2><div><span>✔ Tostado en origen</span><span>✔ 100% Arábica de altura</span><span>✔ Seleccionado a mano</span><span>✔ Proceso artesanal familiar</span><span>✔ Envíos rápidos a todo el país</span></div></div><div className="footer-main page-width"><div><Image src="/images/logo-lojanias.png" alt="Lojanías" width={110} height={110} /><p>El café que se comparte, sabe mejor.</p></div><form><label htmlFor="email">Correo electrónico</label><div><input id="email" type="email" placeholder="Dirección de correo electrónico" /><button type="submit">Registrarse</button></div></form></div><div className="footer-bottom page-width"><span>© 2026 Lojanías</span><a href="/policies">Términos y políticas</a><span><a href="https://www.facebook.com/share/1DCAyaMFq7">Facebook</a> · <a href="https://www.instagram.com/lojanias">Instagram</a></span></div></footer>
      <a className="whatsapp" href="https://wa.me/593981949036" aria-label="Hablar con Lojanías por WhatsApp">•••</a>
    </main>
  );
}
