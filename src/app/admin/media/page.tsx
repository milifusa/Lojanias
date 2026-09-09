import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { uploadMedia } from "./actions";

export const dynamic = "force-dynamic";
export default async function AdminMediaPage() {
  const { supabase } = await requireAdmin();
  const folders = ["library", "products", "blog", "site"];
  const groups = await Promise.all(folders.map(async (folder) => ({ folder, files: (await supabase.storage.from("catalog-media").list(folder, { limit: 100, sortBy: { column: "created_at", order: "desc" } })).data ?? [] })));
  return <main className="admin-shell"><div className="admin-back"><Link href="/admin">← Panel</Link><h1>Biblioteca de imágenes</h1><p>Fotografías de productos, blog y secciones del sitio.</p></div>
    <form className="admin-upload" action={uploadMedia}><input name="image" type="file" accept="image/jpeg,image/png,image/webp" required /><button>Subir imagen</button></form>
    <div className="admin-media-grid">{groups.flatMap(({ folder, files }) => files.filter((file) => file.name !== ".emptyFolderPlaceholder").map((file) => { const path = `${folder}/${file.name}`; const url = supabase.storage.from("catalog-media").getPublicUrl(path).data.publicUrl; return <article key={path}><div><Image src={url} alt={file.name} fill sizes="240px" unoptimized /></div><small>{folder}</small><strong>{file.name}</strong></article>; }))}</div>
  </main>;
}
