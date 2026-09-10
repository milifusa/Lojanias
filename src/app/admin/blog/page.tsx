import Link from "next/link";
import { AdminNavigation } from "@/components/admin-navigation";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  const { supabase } = await requireAdmin();
  const { data: posts } = await supabase.from("blog_posts").select("id,title,slug,is_published").order("updated_at", { ascending: false });
  return <main className="admin-shell">
    <AdminNavigation />
    <div className="admin-back admin-back-row"><div><Link href="/admin">← Panel</Link><h1>Blog</h1></div><Link className="admin-primary" href="/admin/blog/new">Nuevo artículo</Link></div>
    <div className="admin-list">{posts?.length ? posts.map((post) => <Link href={`/admin/blog/${post.id}`} key={post.id}><div><strong>{post.title}</strong><span>/{post.slug}</span></div><em>{post.is_published ? "Publicado" : "Borrador"}</em><b>Editar →</b></Link>) : <div className="admin-empty"><h2>Aún no hay artículos importados</h2><p>Puedes crear el primero desde este panel.</p></div>}</div>
  </main>;
}
