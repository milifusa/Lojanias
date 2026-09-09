import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { AdminPostForm } from "@/components/admin-post-form";

export const dynamic = "force-dynamic";
export default async function EditPostPage({ params }: PageProps<"/admin/blog/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data: post } = await supabase.from("blog_posts").select("*").eq("id", id).single();
  if (!post) notFound();
  const imageUrl = post.cover_image_path ? supabase.storage.from("catalog-media").getPublicUrl(post.cover_image_path).data.publicUrl : undefined;
  return <main className="admin-shell"><div className="admin-back"><Link href="/admin/blog">← Blog</Link><h1>Editar artículo</h1></div><AdminPostForm post={post} imageUrl={imageUrl} /></main>;
}

