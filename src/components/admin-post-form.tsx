import Image from "next/image";
import { savePost } from "@/app/admin/blog/actions";

type Post = {
  id?: string;
  title?: string;
  slug?: string;
  excerpt?: string | null;
  body?: string | null;
  cover_image_path?: string | null;
  cover_alt?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  is_published?: boolean;
};

export function AdminPostForm({ post = {}, imageUrl }: { post?: Post; imageUrl?: string }) {
  return <form className="admin-form" action={savePost}>
    <input type="hidden" name="id" value={post.id ?? ""} />
    <input type="hidden" name="current_image" value={post.cover_image_path ?? ""} />
    {imageUrl && <div className="admin-preview"><Image src={imageUrl} alt={post.cover_alt ?? post.title ?? "Portada"} fill sizes="700px" unoptimized /></div>}
    <label>Título<input name="title" defaultValue={post.title ?? ""} required /></label>
    <label>Dirección del artículo<input name="slug" defaultValue={post.slug ?? ""} placeholder="titulo-del-articulo" required /></label>
    <label>Resumen<textarea name="excerpt" defaultValue={post.excerpt ?? ""} rows={3} /></label>
    <label>Contenido<textarea name="body" defaultValue={post.body ?? ""} rows={14} /></label>
    <label>Texto alternativo de imagen<input name="cover_alt" defaultValue={post.cover_alt ?? ""} /></label>
    <label>Portada<input name="image" type="file" accept="image/jpeg,image/png,image/webp" /></label>
    <label>Título SEO<input name="seo_title" defaultValue={post.seo_title ?? ""} /></label>
    <label>Descripción SEO<textarea name="seo_description" defaultValue={post.seo_description ?? ""} rows={3} /></label>
    <label className="admin-check"><input type="checkbox" name="is_published" defaultChecked={post.is_published} /> Publicado</label>
    <button type="submit">Guardar artículo</button>
  </form>;
}
