"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/require-admin";

export async function saveSettings(formData: FormData) {
  const { supabase } = await requireAdmin();
  const entries = [
    ["public.business", { name: formData.get("name"), email: formData.get("email"), phone: formData.get("phone"), whatsapp: formData.get("whatsapp"), address: formData.get("address"), hours: formData.get("hours") }],
    ["public.seo", { title: formData.get("seo_title"), description: formData.get("seo_description") }],
    ["public.social", { instagram: formData.get("instagram"), facebook: formData.get("facebook") }],
  ].map(([key, value]) => ({ key, value }));
  const { error } = await supabase.from("site_settings").upsert(entries);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

