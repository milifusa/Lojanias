import Image from "next/image";
import { InnerHero } from "@/components/inner-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata = { title:"Empresas y eventos", description:"Café, servicios de tostado y experiencias Lojanías para empresas, productores y eventos." };

export default function BusinessPage() {
  return <main><SiteHeader /><InnerHero title="Empresas y eventos" /><section className="business-page page-width"><div className="business-lead"><p className="content-kicker">Soluciones a tu medida</p><h2>Café para negocios, productores y momentos importantes.</h2><p>Preparamos propuestas para oficinas, cafeterías, hoteles, regalos corporativos, reuniones y celebraciones.</p></div><div className="business-split"><div className="business-image"><Image src="/images/servicios-tostaduria.jpg" alt="Servicios de tostaduría Lojanías" fill sizes="50vw" /></div><div><h3>Servicios de tostaduría</h3><ul><li>Tostado según el perfil requerido.</li><li>Molienda para distintos métodos.</li><li>Trillado para productores.</li><li>Empacado según peso y necesidad.</li></ul><h3>Empresas y eventos</h3><ul><li>Café para oficinas y equipos.</li><li>Regalos corporativos.</li><li>Catas y talleres.</li><li>Atención para reuniones y celebraciones.</li></ul><a className="lv-btn" href="https://wa.me/593981949036?text=Hola%20Lojanias%2C%20quiero%20solicitar%20una%20propuesta">Solicitar una propuesta</a></div></div></section><SiteFooter /></main>;
}
