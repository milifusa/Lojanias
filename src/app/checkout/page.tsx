import { CheckoutView } from "@/components/checkout-view";
import { InnerHero } from "@/components/inner-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCheckoutSettings } from "@/lib/checkout";

export const dynamic = "force-dynamic";

export const metadata={title:"Finalizar compra",description:"Confirma tu pedido Lojanías para retiro o entrega."};
export default async function CheckoutPage(){const settings=await getCheckoutSettings();return <main><SiteHeader/><InnerHero title="Finalizar compra"/><section className="checkout-page page-width"><CheckoutView settings={settings}/></section><SiteFooter/></main>}

