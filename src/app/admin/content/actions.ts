"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";

export async function updateSection(formData: FormData) {
  const { supabase } = await requireAdmin();
  const key = String(formData.get("key"));
  const image = formData.get("image");
  let imagePath = String(formData.get("current_image") ?? "") || null;

  if (image instanceof File && image.size > 0) {
    const extension = image.name.split(".").pop()?.toLowerCase() || "jpg";
    imagePath = `site/${key.replaceAll(".", "-")}-${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from("catalog-media")
      .upload(imagePath, image, { upsert: false });
    if (uploadError) throw new Error(uploadError.message);
  }

  const { error } = await supabase.from("site_sections").update({
    title: String(formData.get("title") ?? ""),
    body: String(formData.get("body") ?? ""),
    image_path: imagePath,
    button_label: String(formData.get("button_label") ?? "") || null,
    button_href: String(formData.get("button_href") ?? "") || null,
  }).eq("key", key);
  if (error) throw new Error(error.message);

  revalidatePath("/", "layout");
  redirect("/admin/content");
}

