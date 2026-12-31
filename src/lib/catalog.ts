import catalogData from "../../data/catalog.json";
import { createPublicClient } from "@/lib/supabase/public";

export type ProductVariant = {
  id: number;
  title: string;
  price: string;
  available: boolean;
  sku: string | null;
};

export type Product = {
  id: number;
  title: string;
  handle: string;
  descriptionHtml: string;
  productType: string;
  tags: string[];
  image: string;
  imageAlt: string;
  variants: ProductVariant[];
};

export const products = catalogData as Product[];

export const categoryDetails = {
  "cafe-lojanias": {
    title: "Café Lojanías",
    description: "Café arábica de altura, seleccionado a mano y tostado en origen.",
    image: "/images/cafe-gourmet-400g.png",
  },
  accesorios: {
    title: "Accesorios",
    description: "Métodos y herramientas para preparar y disfrutar mejor cada café.",
    image: "/images/aceite-coco.png",
  },
  "servicios-de-tostaduria": {
    title: "Servicios de tostaduría",
    description: "Tostado, molido, trillado y enfundado de café para productores y negocios.",
    image: "/images/servicios-tostaduria.jpg",
  },
} as const;

export type CategorySlug = keyof typeof categoryDetails;

export function isRoasteryService(product: Product) {
  return product.productType.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es").trim() === "servicios de tostaduria";
}

export function getProduct(handle: string) {
  return products.find((product) => product.handle === handle);
}

export function getProductsByCategory(slug: CategorySlug) {
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("es")
      .trim();
  const normalized = normalize(slug.replaceAll("-", " "));
  return products.filter((product) => {
    const values = [product.productType, ...product.tags]
      .map(normalize);
    return values.some((value) => value === normalized);
  });
}

type DatabaseProduct = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  product_type: string | null;
  product_variants: Array<{ id: string; name: string; price_cents: number; is_available: boolean; sku: string | null }>;
  product_media: Array<{ storage_path: string; alt_text: string; position: number }>;
};

function mapDatabaseProduct(product: DatabaseProduct, imageUrl: (path: string) => string): Product {
  const media = [...(product.product_media ?? [])].sort((a, b) => a.position - b.position)[0];
  return {
    id: Number.parseInt(product.id.replaceAll("-", "").slice(0, 12), 16),
    title: product.name,
    handle: product.slug,
    descriptionHtml: product.description ?? "",
    productType: product.product_type ?? "Otros",
    tags: [],
    image: media ? imageUrl(media.storage_path) : "/images/logo-lojanias.png",
    imageAlt: media?.alt_text || product.name,
    variants: (product.product_variants ?? []).map((variant) => ({
      id: Number.parseInt(variant.id.replaceAll("-", "").slice(0, 12), 16),
      title: variant.name,
      price: (variant.price_cents / 100).toFixed(2),
      available: variant.is_available,
      sku: variant.sku,
    })),
  };
}

export async function getCatalogProducts() {
  const supabase = createPublicClient();
  if (!supabase) return products;
  const { data, error } = await supabase.from("products").select("id,name,slug,description,product_type,product_variants(id,name,price_cents,is_available,sku),product_media(storage_path,alt_text,position)").eq("status", "active").order("name");
  if (error) throw new Error("No se pudo cargar el catálogo actualizado.");
  const imageUrl = (path: string) => supabase.storage.from("catalog-media").getPublicUrl(path).data.publicUrl;
  return ((data ?? []) as DatabaseProduct[]).map((product) => mapDatabaseProduct(product, imageUrl));
}

export async function getCatalogProduct(handle: string) {
  const liveProducts = await getCatalogProducts();
  return liveProducts.find((product) => product.handle === handle);
}

export async function getCatalogProductsByCategory(slug: CategorySlug) {
  const liveProducts = await getCatalogProducts();
  const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es").trim();
  const normalized = normalize(slug.replaceAll("-", " "));
  return liveProducts.filter((product) => normalize(product.productType) === normalized);
}

export function formatPrice(price: string) {
  return `$${Number(price).toFixed(2)} USD`;
}
