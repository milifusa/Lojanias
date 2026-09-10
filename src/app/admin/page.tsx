import Link from "next/link";
import { BookOpen, FileText, Images, Package, Settings, ShoppingBag } from "lucide-react";
import { AdminNavigation } from "@/components/admin-navigation";
import { requireAdmin } from "@/lib/require-admin";
import { signOutAdmin } from "./actions";

export const dynamic = "force-dynamic";

const sections = [
  { title: "Productos", href: "/admin/products", text: "Fotografías, precios, inventario y publicación.", icon: Package },
  { title: "Páginas", href: "/admin/content", text: "Portada, historia y secciones importantes.", icon: FileText },
  { title: "Blog", href: "/admin/blog", text: "Artículos, imágenes y contenido para Google.", icon: BookOpen },
  { title: "Imágenes", href: "/admin/media", text: "Biblioteca visual de productos y del sitio.", icon: Images },
  { title: "Pedidos", href: "/admin/orders", text: "Pagos, preparación, retiro y entregas.", icon: ShoppingBag },
  { title: "Ajustes", href: "/admin/settings", text: "Negocio, banco, horarios, entrega y SEO.", icon: Settings },
];

export default async function AdminPage() {
  const { supabase, profile } = await requireAdmin();
  const [products, activeProducts, pendingOrders, publishedPosts] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("orders").select("id", { count: "exact", head: true }).in("status", ["pending", "payment_pending", "paid", "preparing", "ready", "shipped"]),
    supabase.from("blog_posts").select("id", { count: "exact", head: true }).eq("is_published", true),
  ]);

  return (
    <main className="admin-shell">
      <header>
        <div><p>Lojanías</p><h1>Panel de administración</h1></div>
        <div>
          <span>Hola, {profile.full_name || "Administrador"}</span>
          <Link href="/" target="_blank">Ver tienda ↗</Link>
          <form action={signOutAdmin}><button className="admin-logout">Cerrar sesión</button></form>
        </div>
      </header>
      <AdminNavigation />
      <section className="admin-welcome">
        <p className="admin-eyebrow">Resumen de hoy</p>
        <h2>¿Qué quieres actualizar?</h2>
        <p>Elige una sección. Los cambios guardados se reflejan directamente en la tienda.</p>
      </section>
      <section className="admin-dashboard-stats" aria-label="Estado del sitio">
        <article><span>Productos</span><strong>{products.count ?? 0}</strong><small>{activeProducts.count ?? 0} publicados</small></article>
        <article><span>Pedidos por atender</span><strong>{pendingOrders.count ?? 0}</strong><small>requieren seguimiento</small></article>
        <article><span>Artículos publicados</span><strong>{publishedPosts.count ?? 0}</strong><small>visibles en el blog</small></article>
        <article className="online"><span>Sitio web</span><strong>En línea</strong><small>lojanias.com</small></article>
      </section>
      <div className="admin-grid">
        {sections.map(({ title, href, text, icon: Icon }) => (
          <Link href={href} key={href}>
            <div className="admin-grid-icon"><Icon aria-hidden="true" size={24} /></div>
            <span>Administrar</span>
            <h2>{title}</h2>
            <p>{text}</p>
            <strong>Abrir sección →</strong>
          </Link>
        ))}
      </div>
    </main>
  );
}
