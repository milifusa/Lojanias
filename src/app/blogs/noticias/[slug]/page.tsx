import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { blogPosts, getPublishedBlogPost } from "@/lib/content";

export const dynamic = "force-dynamic";

export function generateStaticParams() { return blogPosts.map((post) => ({ slug:post.slug })); }
export async function generateMetadata({params}:PageProps<"/blogs/noticias/[slug]">) { const {slug}=await params; const post=await getPublishedBlogPost(slug); return post ? {title:post.title,description:post.excerpt,openGraph:{images:[post.image]}} : {}; }

export default async function ArticlePage({params}:PageProps<"/blogs/noticias/[slug]">) {
  const {slug}=await params; const post=await getPublishedBlogPost(slug); if(!post) notFound();
  return <main><div className="product-header"><SiteHeader /></div><article className="article-page"><div className="article-heading page-width"><p className="content-kicker">Historias de café</p><h1>{post.title}</h1><p>Lojanías</p></div><div className="article-cover"><Image src={post.image} alt={post.title} fill priority sizes="100vw" unoptimized={post.image.startsWith("http")} /></div><div className="article-content"><p>{post.excerpt}</p>{post.body ? <div className="preserve-lines">{post.body}</div> : <><h2>Una historia que comienza en el origen</h2><p>En Lojanías creemos que comprender el café permite disfrutarlo mejor. Cada decisión, desde la selección del grano hasta la preparación, influye en el aroma, el cuerpo y el sabor que encontramos en la taza.</p><p>Nuestro trabajo une el conocimiento transmitido por la familia, el cuidado de los productores y una forma de tostar que respeta la identidad del café de Loja.</p><h2>Llévalo a tu taza</h2><p>Elige café fresco, conserva el empaque bien cerrado y ajusta la molienda al método de preparación. El agua limpia y una proporción constante ayudan a repetir los mejores resultados.</p></>}<Link className="lv-btn" href="/collections/cafe-lojanias">Explorar nuestros cafés</Link></div></article><SiteFooter /></main>;
}
