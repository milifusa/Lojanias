import { createPublicClient } from "@/lib/supabase/public";

export type PickupLocation = { id:string; name:string; address:string; hours:string; enabled:boolean };
export type CheckoutSettings = {
  whatsapp:string;
  bank:{ bankName:string; accountType:string; accountNumber:string; accountHolder:string; identity:string; instructions:string };
  pickupLocations:PickupLocation[];
  delivery:{ enabled:boolean; fee:number; zones:string; estimatedTime:string };
};

export const defaultCheckoutSettings:CheckoutSettings = {
  whatsapp:"+593981949036",
  bank:{ bankName:"", accountType:"Cuenta de ahorros", accountNumber:"", accountHolder:"", identity:"", instructions:"Envía el comprobante por WhatsApp indicando tu número de pedido." },
  pickupLocations:[{ id:"cafeteria-loja", name:"Cafetería Lojanías", address:"Bernardo Valdivieso, entre Catacocha y Leopoldo Palacios · Loja", hours:"Lunes a viernes: 09:00–12:00 y 16:00–21:00. Sábados: 16:00–21:00.", enabled:true }],
  delivery:{ enabled:true, fee:0, zones:"Loja. Otros destinos se confirman por WhatsApp.", estimatedTime:"El tiempo se confirma después de recibir el pedido." },
};

export async function getCheckoutSettings():Promise<CheckoutSettings> {
  const supabase=createPublicClient();
  if(!supabase) return defaultCheckoutSettings;
  const {data,error}=await supabase.from("site_settings").select("value").eq("key","public.checkout").single();
  if(error || !data?.value) return defaultCheckoutSettings;
  const value=data.value as Partial<CheckoutSettings>;
  return {
    whatsapp:value.whatsapp || defaultCheckoutSettings.whatsapp,
    bank:{...defaultCheckoutSettings.bank,...value.bank},
    pickupLocations:Array.isArray(value.pickupLocations) && value.pickupLocations.length ? value.pickupLocations : defaultCheckoutSettings.pickupLocations,
    delivery:{...defaultCheckoutSettings.delivery,...value.delivery},
  };
}

