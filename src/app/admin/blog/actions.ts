"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";

export async function savePost(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const image = formData.get("image");
  let coverPath = String(formData.get("current_image") ?? "") || null;

  if (image instanceof File && image.size > 0) {
    const extension = image.name.split(".").pop()?.toLowerCase() || "jpg";
    coverPath = `blog/${slug}-${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from("catalog-media")
      .upload(coverPath, image, { upsert: false });
    if (uploadError) throw new Error(uploadError.message);
  }

  const payload = {
    title: String(formData.get("title") ?? ""),
    slug,
    excerpt: String(formData.get("excerpt") ?? ""),
    body: String(formData.get("body") ?? ""),
    cover_image_path: coverPath,
    cover_alt: String(formData.get("cover_alt") ?? ""),
    seo_title: String(formData.get("seo_title") ?? ""),
    seo_description: String(formData.get("seo_description") ?? ""),
    is_published: formData.get("is_published") === "on",
    published_at: formData.get("is_published") === "on" ? new Date().toISOString() : null,
    author_id: user.id,
  };

  const result = id
    ? await supabase.from("blog_posts").update(payload).eq("id", id)
    : await supabase.from("blog_posts").insert(payload);
  if (result.error) throw new Error(result.error.message);

  revalidatePath("/blogs/noticias", "layout");
  redirect("/admin/blog");
}

