import { CartView } from "@/components/cart-view";
import { InnerHero } from "@/components/inner-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata = { title:"Carrito" };
export default function CartPage() { return <main><SiteHeader /><InnerHero title="Carrito" /><section className="cart-page page-width"><CartView /></section><SiteFooter /></main>; }
