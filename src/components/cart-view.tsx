"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CART_UPDATED_EVENT, type CartItem, readCart, writeCart } from "@/lib/cart";

export function CartView() {
  const [items,setItems] = useState<CartItem[]>([]);
  const [loaded,setLoaded] = useState(false);
  useEffect(() => {
    const sync=()=>{setItems(readCart());setLoaded(true);};
    const timer=window.setTimeout(sync,0);
    window.addEventListener(CART_UPDATED_EVENT,sync);
    window.addEventListener("storage",sync);
    return () => {window.clearTimeout(timer);window.removeEventListener(CART_UPDATED_EVENT,sync);window.removeEventListener("storage",sync);};
  },[]);
  const total = useMemo(() => items.reduce((sum,item) => sum + Number(item.price) * item.quantity,0),[items]);
  function save(next:CartItem[]) { setItems(next); writeCart(next); }

  if (!loaded) return <div className="cart-loading">Cargando tu carrito…</div>;
  if (!items.length) return <div className="empty-state"><h2>Tu carrito está vacío</h2><p>Descubre nuestros cafés, accesorios y métodos de preparación.</p><Link className="lv-btn" href="/collections/all">Ver catálogo</Link></div>;
  return <div className="cart-layout"><div>{items.map((item) => <article className="cart-item" key={`${item.handle}-${item.variantId}`}><div className="cart-image"><Image src={item.image} alt={item.title} fill sizes="120px" unoptimized={item.image.startsWith("http")} /></div><div><h2>{item.title}</h2><p>{item.variant !== "Default Title" ? item.variant : "Presentación única"}</p><strong>${Number(item.price).toFixed(2)} USD</strong><label>Cantidad<input type="number" min={1} value={item.quantity} onChange={(event) => save(items.map((current) => current.variantId === item.variantId ? {...current,quantity:Math.max(1,Number(event.target.value))} : current))} /></label><button onClick={() => save(items.filter((current) => current.variantId !== item.variantId))}>Quitar</button></div></article>)}</div><aside><h2>Resumen</h2><div><span>Subtotal</span><strong>${total.toFixed(2)} USD</strong></div><p>En el siguiente paso eliges retiro o entrega y la forma de pago.</p><Link className="checkout-button" href="/checkout">Continuar al pago</Link></aside></div>;
}
