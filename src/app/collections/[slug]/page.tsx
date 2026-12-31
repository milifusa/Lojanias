import { notFound } from "next/navigation";
import { CatalogProductCard } from "@/components/catalog-product-card";
import { InnerHero } from "@/components/inner-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { categoryDetails, getCatalogProductsByCategory, type CategorySlug } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return Object.keys(categoryDetails).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  const category = categoryDetails[slug as CategorySlug];
  return category ? { title: category.title, description: category.description } : {};
}

export default async function CategoryPage({ params }: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  const category = categoryDetails[slug as CategorySlug];
  if (!category) notFound();
  const categoryProducts = await getCatalogProductsByCategory(slug as CategorySlug);

  return (
    <main>
      <SiteHeader />
      <InnerHero title={category.title} />
      <section className="catalog-page page-width">
        <div className="category-intro"><h2>{category.title}</h2><p>{category.description}</p></div>
        <div className="catalog-toolbar"><span>Filtros</span><strong>{categoryProducts.length} artículos</strong><span>Ordenar</span></div>
        <div className="catalog-grid">
          {categoryProducts.map((product) => <CatalogProductCard product={product} key={product.handle} />)}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
