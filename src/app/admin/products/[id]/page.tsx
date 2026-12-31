import { AdminProductPlacement } from "@/components/admin-product-placement";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { updateProduct } from "../actions";

export const dynamic = "force-dynamic";
export default async function EditProductPage({params}:PageProps<"/admin/products/[id]">) {
  const {id}=await params; const {supabase}=await requireAdmin();
  const {data:product}=await supabase.from("products").select("*,product_variants(*),product_media(*)").eq("id",id).single();
  if(!product) notFound();
  const variant=product.product_variants?.[0];
  const media=product.product_media?.sort((a:{position:number},b:{position:number})=>a.position-b.position)?.[0];
  const imageUrl=media ? supabase.storage.from("catalog-media").getPublicUrl(media.storage_path).data.publicUrl : null;
  return <main className="admin-shell"><div className="admin-back"><Link href="/admin/products">← Productos</Link><h1>Editar producto</h1></div><form className="admin-form" action={updateProduct}><input type="hidden" name="id" value={product.id} /><input type="hidden" name="variant_id" value={variant?.id ?? ""} />{imageUrl && <div className="admin-preview contain"><Image src={imageUrl} alt={media.alt_text || product.name} fill sizes="700px" unoptimized /></div>}<label>Nombre<input name="name" defaultValue={product.name} required /></label><label>Dirección del producto<input name="slug" defaultValue={product.slug} required /></label><AdminProductPlacement initialProductType={product.product_type ?? undefined} /><label>Descripción corta<textarea name="short_description" defaultValue={product.short_description ?? ""} rows={3} /></label><label>Descripción completa<textarea name="description" defaultValue={product.description ?? ""} rows={8} /></label><div className="admin-fields"><label>Presentación<input name="variant_name" defaultValue={variant?.name ?? "Presentación única"} /></label><label>Precio USD<input name="price" type="number" min="0" step="0.01" defaultValue={variant ? variant.price_cents/100 : 0} /></label><label>Inventario<input name="stock" type="number" min="0" defaultValue={variant?.stock ?? 0} /></label></div><label className="admin-check"><input type="checkbox" name="is_available" defaultChecked={variant?.is_available ?? true} /> Disponible para comprar</label><label>Estado<select name="status" defaultValue={product.status}><option value="draft">Borrador</option><option value="active">Activo</option><option value="archived">Archivado</option></select></label><label className="admin-check"><input type="checkbox" name="featured" defaultChecked={product.featured} /> Producto destacado</label><label>Título SEO<input name="seo_title" defaultValue={product.seo_title ?? ""} /></label><label>Descripción SEO<textarea name="seo_description" defaultValue={product.seo_description ?? ""} rows={3} /></label><label>Reemplazar fotografía<input name="image" type="file" accept="image/jpeg,image/png,image/webp" /></label><small>Solo se conserva una imagen principal por producto.</small><button type="submit">Guardar cambios</button></form></main>;
}
