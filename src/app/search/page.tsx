import { InnerHero } from "@/components/inner-hero";
import { SearchView } from "@/components/search-view";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata = { title:"Buscar" };
export default function SearchPage() { return <main><SiteHeader /><InnerHero title="Buscar" /><section className="search-page page-width"><SearchView /></section><SiteFooter /></main>; }
