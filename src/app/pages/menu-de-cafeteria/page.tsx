import { InnerHero } from "@/components/inner-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { menuSections } from "@/lib/content";

export const metadata = { title:"Menú de cafetería", description:"Café de origen, bebidas, platos y sabores lojanos en Lojanías Estación Café." };

export default function MenuPage() {
  return <main><SiteHeader /><InnerHero title="Menú de cafetería" /><section className="menu-page page-width"><div className="menu-intro"><p className="content-kicker">Cafetería de especialidad · Loja, Ecuador</p><h2>Nuestro menú</h2><p>Café de origen, bebidas, platos y sabores lojanos preparados para disfrutar en nuestro local.</p><a className="lv-btn" href="https://wa.me/593981949036?text=Hola%20Lojan%C3%ADas%2C%20quisiera%20hacer%20un%20pedido%20de%20la%20cafeter%C3%ADa">Pedir por WhatsApp</a></div><nav className="menu-nav" aria-label="Categorías del menú">{menuSections.map((section) => <a href={`#menu-${section.slug}`} key={section.slug}>{section.title}</a>)}</nav>{menuSections.map((section) => <section className="menu-section" id={`menu-${section.slug}`} key={section.slug}><p>Menú Lojanías</p><h2>{section.title}</h2><div className="menu-grid">{section.items.map(([name,price,description]) => <article key={name}><div><h3>{name}</h3><strong>{price === "Consultar" ? price : `US$ ${price}`}</strong></div><p>{description}</p></article>)}</div></section>)}<p className="menu-disclaimer">Precios en dólares estadounidenses. Disponibilidad sujeta al día y al local.</p></section><SiteFooter /></main>;
}
