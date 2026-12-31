"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { getProductTypeFromFormData } from "@/lib/catalog-placement";

function refreshCatalog() {
  revalidatePath("/");
  revalidatePath("/collections/all");
  revalidatePath("/collections/[slug]", "page");
  revalidatePath("/products/[slug]", "page");
  revalidatePath("/search");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
}

export async function updateProduct(formData:FormData) {
  const {supabase}=await requireAdmin();
  const id=String(formData.get("id"));
  const slug=String(formData.get("slug"));
  const {error}=await supabase.from("products").update({
    name:String(formData.get("name")), slug,
    short_description:String(formData.get("short_description") ?? ""),
    description:String(formData.get("description") ?? ""),
    product_type:getProductTypeFromFormData(formData),
    status:String(formData.get("status")),
    featured:formData.get("featured") === "on",
    seo_title:String(formData.get("seo_title") ?? ""),
    seo_description:String(formData.get("seo_description") ?? ""),
  }).eq("id",id);
  if(error) throw new Error(error.message);

  const image=formData.get("image");
  if(image instanceof File && image.size > 0) {
    const extension=image.name.split(".").pop()?.toLowerCase() || "jpg";
    const path=`products/${slug}-${crypto.randomUUID()}.${extension}`;
    const {error:uploadError}=await supabase.storage.from("catalog-media").upload(path,image,{upsert:false});
    if(uploadError) throw new Error(uploadError.message);
    const { error: mediaError } = await supabase.from("product_media").upsert({product_id:id,storage_path:path,alt_text:String(formData.get("name")),position:0},{onConflict:"product_id,position"});
    if(mediaError) throw new Error(mediaError.message);
  }
  const variantId=String(formData.get("variant_id") ?? "");
  const variantPayload={
    name:String(formData.get("variant_name") ?? "Presentación única"),
    price_cents:Math.max(0,Math.round(Number(formData.get("price") ?? 0)*100)),
    stock:Math.max(0,Math.round(Number(formData.get("stock") ?? 0))),
    is_available:formData.get("is_available") === "on",
  };
  const variantResult=variantId
    ? await supabase.from("product_variants").update(variantPayload).eq("id",variantId)
    : await supabase.from("product_variants").insert({...variantPayload,product_id:id});
  if(variantResult.error) throw new Error(variantResult.error.message);
  revalidatePath(`/admin/products/${id}`);
  refreshCatalog();
  redirect("/admin/products");
}

export async function createProduct(formData:FormData) {
  const {supabase}=await requireAdmin();
  const slug=String(formData.get("slug"));
  const {data:product,error}=await supabase.from("products").insert({
    name:String(formData.get("name")),slug,
    short_description:String(formData.get("short_description") ?? ""),
    description:String(formData.get("description") ?? ""),
    product_type:getProductTypeFromFormData(formData),
    status:String(formData.get("status") ?? "draft"),
    featured:formData.get("featured") === "on",
    seo_title:String(formData.get("seo_title") ?? ""),
    seo_description:String(formData.get("seo_description") ?? ""),
  }).select("id").single();
  if(error || !product) throw new Error(error?.message ?? "No se pudo crear el producto");
  const priceCents=Math.max(0,Math.round(Number(formData.get("price") ?? 0)*100));
  const {error:variantError}=await supabase.from("product_variants").insert({product_id:product.id,name:"Presentación única",price_cents:priceCents,stock:0,is_available:true});
  if(variantError) throw new Error(variantError.message);
  refreshCatalog();
  redirect(`/admin/products/${product.id}`);
}
