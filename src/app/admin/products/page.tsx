import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";
export default async function AdminProductsPage() { const {supabase}=await requireAdmin(); const {data:products}=await supabase.from("products").select("id,name,slug,status,updated_at").order("name"); return <main className="admin-shell"><div className="admin-back admin-back-row"><div><Link href="/admin">← Panel</Link><h1>Productos</h1></div><Link className="admin-primary" href="/admin/products/new">Nuevo producto</Link></div><div className="admin-list">{products?.length ? products.map((product) => <Link href={`/admin/products/${product.id}`} key={product.id}><div><strong>{product.name}</strong><span>/{product.slug}</span></div><em>{product.status}</em><b>Editar →</b></Link>) : <div className="admin-empty"><h2>El catálogo aún no está importado</h2><p>Usa el importador incluido o crea el primer producto.</p></div>}</div></main>; }
