import Link from "next/link";
import { AdminNavigation } from "@/components/admin-navigation";
import { AdminProductBrowser, type AdminProductItem } from "@/components/admin-product-browser";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

type ProductMedia = { storage_path: string; alt_text: string; position: number };
type ProductVariant = { price_cents: number; stock: number; is_available: boolean; position: number };
type ProductRow = {
  id: string;
  name: string;
  slug: string;
  status: string;
  product_type: string | null;
  updated_at: string;
  product_media: ProductMedia[];
  product_variants: ProductVariant[];
};

export default async function AdminProductsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("products")
    .select("id,name,slug,status,product_type,updated_at,product_media(storage_path,alt_text,position),product_variants(price_cents,stock,is_available,position)")
    .order("name");

  const products: AdminProductItem[] = ((data ?? []) as ProductRow[]).map((product) => {
    const media = [...(product.product_media ?? [])].sort((a, b) => a.position - b.position)[0];
    const variant = [...(product.product_variants ?? [])].sort((a, b) => a.position - b.position)[0];
    const imageUrl = media
      ? supabase.storage.from("catalog-media").getPublicUrl(media.storage_path).data.publicUrl
      : "/images/logo-lojanias.png";

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      status: product.status,
      productType: product.product_type ?? "",
      updatedAt: product.updated_at,
      imageUrl,
      imageAlt: media?.alt_text || product.name,
      priceCents: variant?.price_cents ?? 0,
      stock: variant?.stock ?? 0,
      isAvailable: variant?.is_available ?? false,
    };
  });

  return (
    <main className="admin-shell">
      <AdminNavigation />
      <div className="admin-back admin-back-row admin-page-heading">
        <div>
          <Link href="/admin">← Resumen</Link>
          <p className="admin-eyebrow">Catálogo de la tienda</p>
          <h1>Productos</h1>
          <p>Revisa de un vistazo qué está publicado, sus fotografías, precios e inventario.</p>
        </div>
        <Link className="admin-primary" href="/admin/products/new">+ Nuevo producto</Link>
      </div>
      {products.length ? <AdminProductBrowser products={products} /> : (
        <div className="admin-empty"><h2>El catálogo está vacío</h2><p>Crea el primer producto para comenzar a vender.</p><Link className="admin-primary" href="/admin/products/new">Crear producto</Link></div>
      )}
    </main>
  );
}
