import Link from "next/link";
import { AdminNavigation } from "@/components/admin-navigation";
import { requireAdmin } from "@/lib/require-admin";
import { saveSettings } from "./actions";
import { defaultCheckoutSettings, type CheckoutSettings } from "@/lib/checkout";

export const dynamic = "force-dynamic";
export default async function AdminSettingsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("site_settings").select("key,value").in("key", ["public.business", "public.seo", "public.social", "public.checkout"]);
  const values = Object.fromEntries((data ?? []).map((row) => [row.key, row.value]));
  const business = values["public.business"] ?? {};
  const seo = values["public.seo"] ?? {};
  const social = values["public.social"] ?? {};
  const checkout={...defaultCheckoutSettings,...(values["public.checkout"] as Partial<CheckoutSettings> ?? {})};
  const bank={...defaultCheckoutSettings.bank,...checkout.bank};
  const delivery={...defaultCheckoutSettings.delivery,...checkout.delivery};
  const locations=[...(checkout.pickupLocations?.length?checkout.pickupLocations:defaultCheckoutSettings.pickupLocations)];
  while(locations.length<3)locations.push({id:`location-${locations.length+1}`,name:"",address:"",hours:"",enabled:false});
  return <main className="admin-shell"><AdminNavigation /><div className="admin-back admin-page-heading"><Link href="/admin">← Resumen</Link><p className="admin-eyebrow">Preferencias del negocio</p><h1>Configuración</h1><p>Administra los datos que verá el cliente, el SEO, la cuenta bancaria y las opciones de entrega o retiro.</p></div><form className="admin-form" action={saveSettings}>
    <h2>Negocio</h2><label>Nombre<input name="name" defaultValue={business.name ?? "Lojanías"} /></label><label>Correo<input name="email" type="email" defaultValue={business.email ?? ""} /></label><label>Teléfono<input name="phone" defaultValue={business.phone ?? ""} /></label><label>WhatsApp<input name="whatsapp" defaultValue={business.whatsapp ?? "+593981949036"} /></label><label>Dirección<textarea name="address" defaultValue={business.address ?? ""} rows={3} /></label><label>Horarios<textarea name="hours" defaultValue={business.hours ?? ""} rows={4} /></label>
    <h2>SEO</h2><label>Título principal<input name="seo_title" defaultValue={seo.title ?? "Lojanías | Café de altura de Loja"} /></label><label>Descripción para Google<textarea name="seo_description" defaultValue={seo.description ?? ""} rows={4} /></label>
    <h2>Cuenta para transferencias</h2><p className="admin-help">Estos datos se muestran al cliente después de confirmar un pedido por transferencia.</p><div className="admin-fields"><label>Banco<input name="bank_name" defaultValue={bank.bankName}/></label><label>Tipo de cuenta<select name="account_type" defaultValue={bank.accountType}><option>Cuenta de ahorros</option><option>Cuenta corriente</option></select></label><label>Número de cuenta<input name="account_number" defaultValue={bank.accountNumber}/></label></div><label>Titular<input name="account_holder" defaultValue={bank.accountHolder}/></label><label>Cédula o RUC<input name="account_identity" defaultValue={bank.identity}/></label><label>Instrucciones<textarea name="transfer_instructions" defaultValue={bank.instructions} rows={3}/></label><label>WhatsApp para confirmar pedidos<input name="order_whatsapp" defaultValue={checkout.whatsapp}/></label>
    <h2>Ubicaciones y horarios de retiro</h2>{locations.slice(0,3).map((location,index)=><fieldset className="admin-location" key={location.id}><legend>Punto de retiro {index+1}</legend><label>Nombre<input name={`location_${index+1}_name`} defaultValue={location.name}/></label><label>Dirección<textarea name={`location_${index+1}_address`} defaultValue={location.address} rows={2}/></label><label>Horarios disponibles<textarea name={`location_${index+1}_hours`} defaultValue={location.hours} rows={3}/></label><label className="admin-check"><input type="checkbox" name={`location_${index+1}_enabled`} defaultChecked={location.enabled}/> Disponible para retiro</label></fieldset>)}
    <h2>Entrega</h2><label className="admin-check"><input type="checkbox" name="delivery_enabled" defaultChecked={delivery.enabled}/> Permitir entrega a domicilio</label><label>Costo de entrega USD<input name="delivery_fee" type="number" min="0" step="0.01" defaultValue={delivery.fee}/></label><label>Zonas de entrega<textarea name="delivery_zones" defaultValue={delivery.zones} rows={3}/></label><label>Tiempo estimado<textarea name="delivery_time" defaultValue={delivery.estimatedTime} rows={2}/></label>
    <h2>Redes</h2><label>Instagram<input name="instagram" defaultValue={social.instagram ?? "https://www.instagram.com/lojanias"} /></label><label>Facebook<input name="facebook" defaultValue={social.facebook ?? ""} /></label><button>Guardar configuración</button>
  </form></main>;
}
