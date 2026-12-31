"use client";

import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { getCatalogSection } from "@/lib/catalog-placement";

export type AdminProductItem = {
  id: string;
  name: string;
  slug: string;
  status: string;
  productType: string;
  updatedAt: string;
  imageUrl: string;
  imageAlt: string;
  priceCents: number;
  stock: number;
  isAvailable: boolean;
};

const statusLabels: Record<string, string> = {
  active: "Publicado",
  draft: "Borrador",
  archived: "Archivado",
};

export function AdminProductBrowser({ products }: { products: AdminProductItem[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.productType).filter(Boolean))].sort(),
    [products],
  );

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es");
    return products.filter((product) => {
      const matchesQuery = !normalizedQuery || `${product.name} ${product.slug} ${product.productType}`.toLocaleLowerCase("es").includes(normalizedQuery);
      const matchesStatus = status === "all" || product.status === status;
      const matchesCategory = category === "all" || product.productType === category;
      return matchesQuery && matchesStatus && matchesCategory;
    });
  }, [category, products, query, status]);

  const published = products.filter((product) => product.status === "active").length;
  const drafts = products.filter((product) => product.status === "draft").length;
  const lowStock = products.filter((product) => product.stock <= 3).length;

  return (
    <>
      <section className="admin-metrics" aria-label="Resumen del catálogo">
        <article><span>Total</span><strong>{products.length}</strong><small>productos registrados</small></article>
        <article><span>Publicados</span><strong>{published}</strong><small>visibles en la tienda</small></article>
        <article><span>Borradores</span><strong>{drafts}</strong><small>pendientes de publicar</small></article>
        <article className={lowStock ? "attention" : ""}><span>Inventario bajo</span><strong>{lowStock}</strong><small>con 3 unidades o menos</small></article>
      </section>

      <section className="admin-toolbar" aria-label="Buscar y filtrar productos">
        <label className="admin-search">
          <Search aria-hidden="true" size={19} />
          <span className="sr-only">Buscar productos</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nombre, categoría o dirección…" />
        </label>
        <label>
          <span>Estado</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">Todos</option>
            <option value="active">Publicados</option>
            <option value="draft">Borradores</option>
            <option value="archived">Archivados</option>
          </select>
        </label>
        <label>
          <span>Categoría</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">Todas</option>
            {categories.map((item) => <option value={item} key={item}>{item}</option>)}
          </select>
        </label>
      </section>

      <div className="admin-result-count">Mostrando <strong>{filtered.length}</strong> de {products.length} productos</div>
      {filtered.length ? (
        <div className="admin-product-list">
          <div className="admin-product-head" aria-hidden="true">
            <span>Producto</span><span>Precio</span><span>Inventario</span><span>Estado</span><span>Acción</span>
          </div>
          {filtered.map((product) => (
            <article key={product.id}>
              <div className="admin-product-main">
                <div className="admin-product-thumb">
                  <Image src={product.imageUrl} alt={product.imageAlt} fill sizes="76px" unoptimized={product.imageUrl.startsWith("http")} />
                </div>
                <div>
                  <strong>{product.name}</strong>
                  <span>{getCatalogSection(product.productType) === "roastery" ? "Tostaduría" : `Productos · ${product.productType || "Sin categoría"}`}</span>
                  <small>Actualizado {new Date(product.updatedAt).toLocaleDateString("es-EC", { day: "numeric", month: "short", year: "numeric" })}</small>
                </div>
              </div>
              <div className="admin-product-price">{(product.priceCents / 100).toLocaleString("es-EC", { style: "currency", currency: "USD" })}</div>
              <div className={`admin-stock ${product.stock <= 3 ? "low" : ""}`}><strong>{product.stock}</strong><span>{product.isAvailable ? "Disponible" : "No disponible"}</span></div>
              <div><span className={`admin-status admin-status--${product.status}`}>{statusLabels[product.status] ?? product.status}</span></div>
              <div className="admin-product-actions">
                <Link href={`/products/${product.slug}`} target="_blank">Ver</Link>
                <Link className="admin-edit-button" href={`/admin/products/${product.id}`}>Editar</Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="admin-empty admin-empty--compact"><h2>No encontramos productos</h2><p>Prueba con otra búsqueda o limpia los filtros.</p></div>
      )}
    </>
  );
}
