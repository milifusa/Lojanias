import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) throw new Error("Configura NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.");

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
const catalog = JSON.parse(await readFile("data/catalog.json", "utf8"));
const { data: categories, error: categoryError } = await supabase.from("categories").select("id,slug,name");
if (categoryError) throw categoryError;

const normalize = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

for (const source of catalog) {
  const { data: product, error: productError } = await supabase.from("products").upsert({
    name: source.title,
    slug: source.handle,
    description: source.descriptionHtml,
    product_type: source.productType,
    status: "active",
    shopify_product_id: source.id,
    seo_title: source.title,
  }, { onConflict: "shopify_product_id" }).select("id").single();
  if (productError) throw productError;

  for (const [position, variant] of source.variants.entries()) {
    const { error } = await supabase.from("product_variants").upsert({
      product_id: product.id,
      name: variant.title,
      sku: variant.sku || null,
      price_cents: Math.round(Number(variant.price) * 100),
      stock: variant.available ? 1 : 0,
      track_inventory: false,
      is_available: variant.available,
      shopify_variant_id: variant.id,
      position,
    }, { onConflict: "shopify_variant_id" });
    if (error) throw error;
  }

  const category = categories.find((item) => normalize(item.name) === normalize(source.productType));
  if (category) {
    const { error } = await supabase.from("product_categories").upsert({ product_id: product.id, category_id: category.id });
    if (error) throw error;
  }

  if (source.image.startsWith("/images/")) {
    const imageBytes = await readFile(join("public", source.image));
    const filename = basename(source.image);
    const storagePath = `products/${filename}`;
    const extension = filename.split(".").pop()?.toLowerCase();
    const contentType = extension === "png" ? "image/png" : extension === "webp" ? "image/webp" : "image/jpeg";
    const { error: uploadError } = await supabase.storage.from("catalog-media").upload(storagePath, imageBytes, { contentType, upsert: true });
    if (uploadError) throw uploadError;
    const { error: mediaError } = await supabase.from("product_media").upsert({ product_id: product.id, storage_path: storagePath, alt_text: source.imageAlt, position: 0 }, { onConflict: "product_id,position" });
    if (mediaError) throw mediaError;
  }
  console.log(`Importado: ${source.title}`);
}

const sharedImages = {
  "hero-cafeteria-desktop.jpg": "public/images/hero-cafeteria-desktop.jpg",
  "miguel-castillo-lojanias.jpg": "public/images/miguel-castillo-lojanias.jpg",
  "familia-lojanias.png": "public/images/familia-lojanias.png",
  "servicios-tostaduria.jpg": "public/images/servicios-tostaduria.jpg",
  "ruta-cafe-loja.jpg": "public/images/ruta-cafe-loja.jpg",
  "origen-cafe-loja.jpg": "public/images/origen-cafe-loja.jpg",
  "cafe-gourmet-400g.png": "public/images/cafe-gourmet-400g.png",
  "v60-hario.png": "public/images/v60-hario.png",
};

for (const [filename, localPath] of Object.entries(sharedImages)) {
  const bytes = await readFile(localPath);
  const extension = filename.split(".").pop();
  const contentType = extension === "png" ? "image/png" : "image/jpeg";
  for (const folder of ["site", "blog"]) {
    const { error } = await supabase.storage.from("catalog-media").upload(`${folder}/${filename}`, bytes, { contentType, upsert: true });
    if (error) throw error;
  }
}

console.log(`Importación terminada: ${catalog.length} productos.`);
