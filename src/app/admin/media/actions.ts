"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/require-admin";

export async function uploadMedia(formData: FormData) {
  const { supabase } = await requireAdmin();
  const image = formData.get("image");
  if (!(image instanceof File) || image.size === 0) return;
  const safeName = image.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");
  const storagePath = `library/${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabase.storage.from("catalog-media").upload(storagePath, image, { upsert: false });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/media");
}

