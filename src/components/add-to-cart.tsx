"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ProductVariant } from "@/lib/catalog";
import { readCart, writeCart } from "@/lib/cart";

type Props = {
  handle: string;
  title: string;
  image: string;
  variants: ProductVariant[];
};

export function AddToCart({ handle, title, image, variants }: Props) {
  const [variantId, setVariantId] = useState(String(variants[0]?.id ?? ""));
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const selected = useMemo(() => variants.find((variant) => String(variant.id) === variantId) ?? variants[0], [variantId, variants]);

  function add() {
    if (!selected) return;
    const existing = readCart();
    const index = existing.findIndex((item) => item.variantId === selected.id);
    if (index >= 0) existing[index].quantity += quantity;
    else existing.push({ variantId:selected.id, handle, title, variant:selected.title, price:selected.price, image, quantity });
    writeCart(existing);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div className="purchase-box">
      {variants.length > 1 && <label>Presentación<select value={variantId} onChange={(event) => setVariantId(event.target.value)}>{variants.map((variant) => <option value={variant.id} key={variant.id}>{variant.title} — ${Number(variant.price).toFixed(2)}</option>)}</select></label>}
      <label>Cantidad<input min={1} type="number" value={quantity} onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))} /></label>
      <button type="button" onClick={add}>{added ? "✓ Añadido al carrito" : "Añadir al carrito"}</button>
      {added && <div className="cart-added-message"><span>El producto ya está en tu carrito.</span><Link href="/cart">Ver carrito →</Link></div>}
    </div>
  );
}
