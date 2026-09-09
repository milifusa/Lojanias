import { InnerHero } from "@/components/inner-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata = { title:"Términos y políticas" };
export default function PoliciesPage() { return <main><SiteHeader /><InnerHero title="Términos y políticas" /><section className="article-content"><h2>Compras y disponibilidad</h2><p>Los precios se muestran en dólares estadounidenses. La disponibilidad puede variar según inventario y local.</p><h2>Envíos y retiro</h2><p>El costo y plazo se confirman antes de finalizar el pedido. También puedes coordinar el retiro en la cafetería.</p><h2>Cambios y contacto</h2><p>Para resolver inconvenientes con un pedido, comunícate con Lojanías al +593 98 194 9036.</p></section><SiteFooter /></main>; }
