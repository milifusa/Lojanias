import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { formatPrice, getCatalogProduct, products } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.handle }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getCatalogProduct(slug);
  return product ? { title: product.title, description: product.descriptionHtml.replace(/<[^>]+>/g, "").slice(0, 155), openGraph: { images: [product.image] } } : {};
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getCatalogProduct(slug);
  if (!product) notFound();
  const price = product.variants[0]?.price ?? "0";

  return (
    <main>
      <div className="product-header"><SiteHeader /></div>
      <section className="product-detail page-width">
        <div className="product-detail-image"><Image src={product.image} alt={product.imageAlt} fill priority sizes="(max-width:800px) 100vw, 52vw" unoptimized={product.image.startsWith("http")} /></div>
        <div className="product-detail-copy">
          <p className="breadcrumb"><Link href="/collections/all">Catálogo</Link> / {product.productType}</p>
          <h1>{product.title}</h1>
          <p className="product-price">{formatPrice(price)}</p>
          <div className="product-description" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
          <AddToCart handle={product.handle} title={product.title} image={product.image} variants={product.variants} />
          <p className="shipping-note">Envío calculado en el pago · Retiro disponible en cafetería</p>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
