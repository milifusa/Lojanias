"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/require-admin";

export async function saveSettings(formData: FormData) {
  const { supabase } = await requireAdmin();
  const pickupLocations=[1,2,3].map((position)=>({
    id:`location-${position}`,
    name:String(formData.get(`location_${position}_name`)??"").trim(),
    address:String(formData.get(`location_${position}_address`)??"").trim(),
    hours:String(formData.get(`location_${position}_hours`)??"").trim(),
    enabled:formData.get(`location_${position}_enabled`) === "on",
  })).filter((location)=>location.name && location.address);
  const entries = [
    ["public.business", { name: formData.get("name"), email: formData.get("email"), phone: formData.get("phone"), whatsapp: formData.get("whatsapp"), address: formData.get("address"), hours: formData.get("hours") }],
    ["public.seo", { title: formData.get("seo_title"), description: formData.get("seo_description") }],
    ["public.social", { instagram: formData.get("instagram"), facebook: formData.get("facebook") }],
    ["public.checkout", {
      whatsapp:String(formData.get("order_whatsapp")??""),
      bank:{bankName:String(formData.get("bank_name")??""),accountType:String(formData.get("account_type")??""),accountNumber:String(formData.get("account_number")??""),accountHolder:String(formData.get("account_holder")??""),identity:String(formData.get("account_identity")??""),instructions:String(formData.get("transfer_instructions")??"")},
      pickupLocations,
      delivery:{enabled:formData.get("delivery_enabled") === "on",fee:Math.max(0,Number(formData.get("delivery_fee")??0)),zones:String(formData.get("delivery_zones")??""),estimatedTime:String(formData.get("delivery_time")??"")},
    }],
  ].map(([key, value]) => ({ key, value }));
  const { error } = await supabase.from("site_settings").upsert(entries);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  revalidatePath("/checkout");
}
