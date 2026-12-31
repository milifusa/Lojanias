import { InnerHero } from "@/components/inner-hero";
import { SearchView } from "@/components/search-view";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCatalogProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata = { title:"Buscar" };
export default async function SearchPage() {
  const products = await getCatalogProducts();
  return <main><SiteHeader /><InnerHero title="Buscar" /><section className="search-page page-width"><SearchView products={products} /></section><SiteFooter /></main>;
}
