import Image from "next/image";
import Link from "next/link";
import { CatalogProductCard } from "@/components/catalog-product-card";
import { InnerHero } from "@/components/inner-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { categoryDetails, getCatalogProducts, isRoasteryService } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Productos",
  description: "Catálogo de café y accesorios Lojanías.",
};

export default async function CatalogPage() {
  const products = (await getCatalogProducts()).filter((product) => !isRoasteryService(product));
  return (
    <main>
      <SiteHeader />
      <InnerHero title="Productos" />
      <section className="catalog-page page-width">
        <h2>Compra por categoría</h2>
        <div className="catalog-categories">
          {Object.entries(categoryDetails).filter(([slug]) => slug !== "servicios-de-tostaduria").map(([slug, category]) => (
            <Link href={`/collections/${slug}`} key={slug}>
              <span>{category.title}</span>
              <div><Image src={category.image} alt={category.title} fill sizes="33vw" /></div>
            </Link>
          ))}
        </div>
        <div className="catalog-toolbar"><span>Filtros</span><strong>{products.length} artículos</strong><span>Ordenar</span></div>
        <div className="catalog-grid" id="ResultsList">
          {products.map((product) => <CatalogProductCard product={product} key={product.handle} />)}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
