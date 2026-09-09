import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { createProduct } from "../actions";

export const dynamic = "force-dynamic";
export default async function NewProductPage() {
  await requireAdmin();
  return <main className="admin-shell"><div className="admin-back"><Link href="/admin/products">← Productos</Link><h1>Nuevo producto</h1></div><form className="admin-form" action={createProduct}><label>Nombre<input name="name" required /></label><label>Dirección del producto<input name="slug" placeholder="cafe-especial-500g" required /></label><label>Categoría<select name="product_type"><option>Café Lojanías</option><option>Accesorios</option><option>Servicios de tostaduría</option></select></label><label>Descripción corta<textarea name="short_description" rows={3} /></label><label>Descripción completa<textarea name="description" rows={8} /></label><label>Precio USD<input name="price" type="number" min="0" step="0.01" defaultValue="0" /></label><label>Estado<select name="status" defaultValue="draft"><option value="draft">Borrador</option><option value="active">Activo</option></select></label><label className="admin-check"><input type="checkbox" name="featured" /> Producto destacado</label><label>Título SEO<input name="seo_title" /></label><label>Descripción SEO<textarea name="seo_description" rows={3} /></label><button>Crear producto</button></form></main>;
}
