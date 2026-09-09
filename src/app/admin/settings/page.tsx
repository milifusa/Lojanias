import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { saveSettings } from "./actions";

export const dynamic = "force-dynamic";
export default async function AdminSettingsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("site_settings").select("key,value").in("key", ["public.business", "public.seo", "public.social"]);
  const values = Object.fromEntries((data ?? []).map((row) => [row.key, row.value]));
  const business = values["public.business"] ?? {};
  const seo = values["public.seo"] ?? {};
  const social = values["public.social"] ?? {};
  return <main className="admin-shell"><div className="admin-back"><Link href="/admin">← Panel</Link><h1>Configuración</h1><p>Datos generales usados en toda la página.</p></div><form className="admin-form" action={saveSettings}>
    <h2>Negocio</h2><label>Nombre<input name="name" defaultValue={business.name ?? "Lojanías"} /></label><label>Correo<input name="email" type="email" defaultValue={business.email ?? ""} /></label><label>Teléfono<input name="phone" defaultValue={business.phone ?? ""} /></label><label>WhatsApp<input name="whatsapp" defaultValue={business.whatsapp ?? "+593981949036"} /></label><label>Dirección<textarea name="address" defaultValue={business.address ?? ""} rows={3} /></label><label>Horarios<textarea name="hours" defaultValue={business.hours ?? ""} rows={4} /></label>
    <h2>SEO</h2><label>Título principal<input name="seo_title" defaultValue={seo.title ?? "Lojanías | Café de altura de Loja"} /></label><label>Descripción para Google<textarea name="seo_description" defaultValue={seo.description ?? ""} rows={4} /></label>
    <h2>Redes</h2><label>Instagram<input name="instagram" defaultValue={social.instagram ?? "https://www.instagram.com/lojanias"} /></label><label>Facebook<input name="facebook" defaultValue={social.facebook ?? ""} /></label><button>Guardar configuración</button>
  </form></main>;
}

