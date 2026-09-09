import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { AdminPostForm } from "@/components/admin-post-form";

export const dynamic = "force-dynamic";
export default async function NewPostPage() {
  await requireAdmin();
  return <main className="admin-shell"><div className="admin-back"><Link href="/admin/blog">← Blog</Link><h1>Nuevo artículo</h1></div><AdminPostForm /></main>;
}

