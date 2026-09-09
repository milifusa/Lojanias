"use client";

import { useMemo, useState } from "react";
import { CatalogProductCard } from "@/components/catalog-product-card";
import { products } from "@/lib/catalog";

export function SearchView() {
  const [query,setQuery] = useState("");
  const results = useMemo(() => products.filter((product) => `${product.title} ${product.productType}`.toLocaleLowerCase("es").includes(query.toLocaleLowerCase("es"))),[query]);
  return <><label className="search-box">Buscar en Lojanías<input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Café, accesorios, tostado..." /></label><p className="search-count">{results.length} resultados</p><div className="catalog-grid">{results.map((product) => <CatalogProductCard product={product} key={product.handle} />)}</div></>;
}
