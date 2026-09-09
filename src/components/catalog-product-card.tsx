import Image from "next/image";
import Link from "next/link";
import { formatPrice, type Product } from "@/lib/catalog";

export function CatalogProductCard({ product }: { product: Product }) {
  const lowestPrice = product.variants[0]?.price ?? "0";
  return (
    <Link className="catalog-card" href={`/products/${product.handle}`}>
      <div className="catalog-card-image"><Image src={product.image} alt={product.imageAlt} fill sizes="(max-width:749px) 50vw, 25vw" unoptimized={product.image.startsWith("http")} /></div>
      <div className="catalog-card-meta"><h3>{product.title}</h3><span>{formatPrice(lowestPrice)}</span></div>
    </Link>
  );
}
