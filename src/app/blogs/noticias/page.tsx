import Image from "next/image";
import Link from "next/link";
import { InnerHero } from "@/components/inner-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPublishedBlogPosts } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata = { title:"Noticias", description:"Historias, preparación y cultura de café de Loja por Lojanías." };

export default async function BlogPage() {
  const blogPosts=await getPublishedBlogPosts();
  return <main><SiteHeader /><InnerHero title="Noticias" /><section className="blog-list page-width"><div className="blog-grid">{blogPosts.map((post) => <article key={post.slug}><Link className="blog-image" href={`/blogs/noticias/${post.slug}`}><Image src={post.image} alt={post.title} fill sizes="33vw" unoptimized={post.image.startsWith("http")} /></Link><div className="blog-body"><h3><Link href={`/blogs/noticias/${post.slug}`}>{post.title}</Link></h3><p className="blog-date">Lojanías</p><p>{post.excerpt}</p><Link className="article-link" href={`/blogs/noticias/${post.slug}`}>Leer más →</Link></div></article>)}</div></section><SiteFooter /></main>;
}
