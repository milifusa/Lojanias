"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type CartItem = { variantId:number; handle:string; title:string; variant:string; price:string; image:string; quantity:number };

export function CartView() {
  const [items,setItems] = useState<CartItem[]>([]);
  useEffect(() => {
    const timer=window.setTimeout(() => setItems(JSON.parse(localStorage.getItem("lojanias_cart") ?? "[]")),0);
    return () => window.clearTimeout(timer);
  },[]);
  const total = useMemo(() => items.reduce((sum,item) => sum + Number(item.price) * item.quantity,0),[items]);
  function save(next:CartItem[]) { setItems(next); localStorage.setItem("lojanias_cart",JSON.stringify(next)); }

  if (!items.length) return <div className="empty-state"><h2>Tu carrito está vacío</h2><p>Descubre nuestros cafés, accesorios y métodos de preparación.</p><Link className="lv-btn" href="/collections/all">Ver catálogo</Link></div>;
  return <div className="cart-layout"><div>{items.map((item) => <article className="cart-item" key={item.variantId}><div className="cart-image"><Image src={item.image} alt={item.title} fill sizes="120px" /></div><div><h2>{item.title}</h2><p>{item.variant !== "Default Title" ? item.variant : "Presentación única"}</p><strong>${Number(item.price).toFixed(2)} USD</strong><label>Cantidad<input type="number" min={1} value={item.quantity} onChange={(event) => save(items.map((current) => current.variantId === item.variantId ? {...current,quantity:Math.max(1,Number(event.target.value))} : current))} /></label><button onClick={() => save(items.filter((current) => current.variantId !== item.variantId))}>Quitar</button></div></article>)}</div><aside><h2>Resumen</h2><div><span>Subtotal</span><strong>${total.toFixed(2)} USD</strong></div><p>Envío e impuestos calculados al confirmar.</p><a className="checkout-button" href={`https://wa.me/593981949036?text=${encodeURIComponent(`Hola Lojanías, quiero confirmar un pedido por $${total.toFixed(2)} USD`)}`}>Continuar pedido</a></aside></div>;
}
