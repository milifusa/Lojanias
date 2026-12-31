"use client";

import { useState } from "react";
import { getCatalogSection, ROASTERY_PRODUCT_TYPE, type CatalogSection } from "@/lib/catalog-placement";

const productCategories = ["Café Lojanías", "Accesorios"];

export function AdminProductPlacement({ initialProductType = "Café Lojanías" }: { initialProductType?: string }) {
  const [section, setSection] = useState<CatalogSection>(() => getCatalogSection(initialProductType));
  const [productType, setProductType] = useState(() =>
    getCatalogSection(initialProductType) === "roastery" ? "Café Lojanías" : initialProductType || "Café Lojanías",
  );

  return (
    <div className="admin-placement">
      <label>
        Mostrar en
        <select name="catalog_section" value={section} onChange={(event) => setSection(event.target.value as CatalogSection)} aria-describedby="catalog-placement-hint" required>
          <option value="products">Productos</option>
          <option value="roastery">Tostaduría</option>
        </select>
      </label>
      <small id="catalog-placement-hint">
        {section === "roastery"
          ? "Se mostrará en Catálogo → Servicios de tostaduría. Para tostado, molido, trillado y enfundado/empacado."
          : "Se mostrará en Catálogo → Productos."}
      </small>
      {section === "products" ? (
        <label>
          Categoría del producto
          <select name="product_type" value={productType} onChange={(event) => setProductType(event.target.value)} required>
            {productCategories.map((category) => <option value={category} key={category}>{category}</option>)}
            {!productCategories.includes(productType) && <option value={productType}>{productType}</option>}
          </select>
        </label>
      ) : <input type="hidden" name="product_type" value={ROASTERY_PRODUCT_TYPE} />}
    </div>
  );
}
