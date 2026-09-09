import { InnerHero } from "@/components/inner-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata = { title:"Contacto", description:"Dirección, horarios y contacto de Lojanías Estación Café en Loja." };

export default function ContactPage() {
  return <main><SiteHeader /><InnerHero title="Contacto" /><section className="content-page page-width"><div className="contact-grid"><div><p className="content-kicker">Visítanos en Loja</p><h2>Conversemos alrededor de un buen café.</h2><p>Estamos en Bernardo Valdivieso, entre Catacocha y Leopoldo Palacios, Loja, Ecuador.</p><div className="contact-list"><div><strong>Lunes a viernes</strong><span>09:00–12:00 y 16:00–21:00</span></div><div><strong>Sábados</strong><span>16:00–21:00</span></div><div><strong>WhatsApp</strong><a href="https://wa.me/593981949036">+593 98 194 9036</a></div></div></div><form className="contact-form"><label>Nombre<input name="name" /></label><label>Correo electrónico<input name="email" type="email" /></label><label>Mensaje<textarea name="message" rows={6} /></label><button type="submit">Enviar mensaje</button></form></div></section><SiteFooter /></main>;
}
