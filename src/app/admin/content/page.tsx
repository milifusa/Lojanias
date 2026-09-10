import Link from "next/link";
import { AdminNavigation } from "@/components/admin-navigation";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const { supabase } = await requireAdmin();
  const { data: sections } = await supabase
    .from("site_sections")
    .select("key,label,title,updated_at")
    .order("key");

  return <main className="admin-shell">
    <AdminNavigation />
    <div className="admin-back"><Link href="/admin">← Panel</Link><h1>Páginas y portada</h1><p>Cambia textos, botones e imágenes principales.</p></div>
    <div className="admin-list">
      {sections?.map((section) => <Link href={`/admin/content/${encodeURIComponent(section.key)}`} key={section.key}>
        <div><strong>{section.label}</strong><span>{section.title}</span></div><em>Contenido</em><b>Editar →</b>
      </Link>)}
    </div>
  </main>;
}
