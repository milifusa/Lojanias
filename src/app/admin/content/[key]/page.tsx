import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { updateSection } from "../actions";

export const dynamic = "force-dynamic";

export default async function EditSectionPage({ params }: PageProps<"/admin/content/[key]">) {
  const { key } = await params;
  const { supabase } = await requireAdmin();
  const { data: section } = await supabase.from("site_sections").select("*").eq("key", key).single();
  if (!section) notFound();
  const publicImage = section.image_path
    ? supabase.storage.from("catalog-media").getPublicUrl(section.image_path).data.publicUrl
    : null;

  return <main className="admin-shell">
    <div className="admin-back"><Link href="/admin/content">← Páginas</Link><h1>{section.label}</h1></div>
    <form className="admin-form" action={updateSection}>
      <input type="hidden" name="key" value={section.key} />
      <input type="hidden" name="current_image" value={section.image_path ?? ""} />
      {publicImage && <div className="admin-preview"><Image src={publicImage} alt={section.title} fill sizes="700px" unoptimized /></div>}
      <label>Título<input name="title" defaultValue={section.title} required /></label>
      <label>Texto<textarea name="body" defaultValue={section.body} rows={9} /></label>
      <label>Texto del botón<input name="button_label" defaultValue={section.button_label ?? ""} /></label>
      <label>Enlace del botón<input name="button_href" defaultValue={section.button_href ?? ""} /></label>
      <label>Reemplazar imagen<input name="image" type="file" accept="image/jpeg,image/png,image/webp" /></label>
      <button type="submit">Guardar cambios</button>
    </form>
  </main>;
}
