import Image from "next/image";
import Link from "next/link";
import { AdminNavigation } from "@/components/admin-navigation";
import { requireAdmin } from "@/lib/require-admin";
import { uploadMedia } from "./actions";

export const dynamic = "force-dynamic";
export default async function AdminMediaPage() {
  const { supabase } = await requireAdmin();
  const folders = ["library", "products", "blog", "site"];
  const groups = await Promise.all(folders.map(async (folder) => ({ folder, files: (await supabase.storage.from("catalog-media").list(folder, { limit: 100, sortBy: { column: "created_at", order: "desc" } })).data ?? [] })));
  const folderNames: Record<string, string> = { library: "Biblioteca", products: "Productos", blog: "Blog", site: "Sitio" };
  const images = groups.flatMap(({ folder, files }) => files
    .filter((file) => file.name !== ".emptyFolderPlaceholder")
    .map((file) => ({ folder, file })));

  return <main className="admin-shell">
    <AdminNavigation />
    <div className="admin-back admin-page-heading">
      <Link href="/admin">← Resumen</Link>
      <p className="admin-eyebrow">Contenido visual</p>
      <h1>Biblioteca de imágenes</h1>
      <p>Aquí puedes comprobar qué fotografías ya están disponibles para productos, artículos y secciones del sitio.</p>
    </div>
    <form className="admin-upload" action={uploadMedia}>
      <div><strong>Agregar una imagen</strong><small>JPG, PNG o WebP. El archivo aparecerá debajo al terminar.</small></div>
      <input name="image" type="file" accept="image/jpeg,image/png,image/webp" required />
      <button>Subir imagen</button>
    </form>
    <p className="admin-result-count">{images.length} {images.length === 1 ? "imagen disponible" : "imágenes disponibles"}</p>
    <div className="admin-media-grid">{images.map(({ folder, file }) => { const path = `${folder}/${file.name}`; const url = supabase.storage.from("catalog-media").getPublicUrl(path).data.publicUrl; return <article key={path}><div><Image src={url} alt={file.name} fill sizes="240px" unoptimized /></div><small>{folderNames[folder] ?? folder}</small><strong title={file.name}>{file.name}</strong></article>; })}</div>
    {!images.length && <div className="admin-empty"><h2>No hay imágenes todavía</h2><p>Usa el formulario superior para subir la primera.</p></div>}
  </main>;
}
