export const ROASTERY_PRODUCT_TYPE = "Servicios de tostaduría";

export type CatalogSection = "products" | "roastery";

export function getCatalogSection(productType: string): CatalogSection {
  const normalized = productType.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es").trim();
  return normalized === "servicios de tostaduria" ? "roastery" : "products";
}

export function getProductTypeFromFormData(formData: FormData) {
  const section = formData.get("catalog_section");
  const productType = String(formData.get("product_type") ?? "").trim() || "Café Lojanías";
  if (section === "roastery") return ROASTERY_PRODUCT_TYPE;
  if (section === null) return productType;
  if (section !== "products") throw new Error("Elige Productos o Tostaduría.");
  if (getCatalogSection(productType) === "roastery") throw new Error("Elige una categoría de productos.");
  return productType;
}
