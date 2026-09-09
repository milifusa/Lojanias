import Link from "next/link";
import { InnerHero } from "@/components/inner-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata = { title:"Cuenta" };
export default function AccountPage() { return <main><SiteHeader /><InnerHero title="Cuenta" /><section className="empty-state account-state page-width"><h2>Cuenta de cliente</h2><p>Las cuentas para consultar pedidos se activarán junto con Supabase. Si administras Lojanías, utiliza el acceso administrativo.</p><Link className="lv-btn" href="/admin/login">Acceso administrador</Link></section><SiteFooter /></main>; }
