"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CART_UPDATED_EVENT, cartQuantity, readCart } from "@/lib/cart";

const links = [
  ["Inicio", "/"],
  ["Catálogo", "/collections/all"],
  ["Contacto", "/pages/contact"],
  ["Blog", "/blogs/noticias"],
  ["Menú Cafetería", "/pages/menu-de-cafeteria"],
  ["Empresas y eventos", "/pages/pedidos-mayoristas-y-eventos"],
] as const;

function CatalogMenu({ id, onNavigate }: { id: string; onNavigate?: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setExpanded(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setExpanded(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [expanded]);

  const navigate = () => {
    setExpanded(false);
    onNavigate?.();
  };

  return <div className="catalog-navigation" ref={container}>
    <button className="catalog-trigger" type="button" ref={trigger} aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>Catálogo<ChevronDown size={16} aria-hidden="true" /></button>
    <div className="catalog-submenu" id={id} hidden={!expanded}>
      <Link href="/collections/all" onClick={navigate}>Productos</Link>
      <Link href="/collections/servicios-de-tostaduria" onClick={navigate}>Servicios de tostaduría</Link>
    </div>
  </div>;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const syncCart = () => setCartCount(cartQuantity(readCart()));
    const timer = window.setTimeout(syncCart, 0);
    window.addEventListener(CART_UPDATED_EVENT, syncCart);
    window.addEventListener("storage", syncCart);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(CART_UPDATED_EVENT, syncCart);
      window.removeEventListener("storage", syncCart);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return <>
    <header className="header">
      <button className="mobile-menu" type="button" aria-label="Abrir menú" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(true)}><Menu size={24} /></button>
      <Link className="logo" href="/" aria-label="Lojanías, inicio"><Image src="/images/logo-lojanias.png" alt="Lojanías Estación Café" width={100} height={100} priority /></Link>
      <nav className="desktop-navigation" aria-label="Navegación principal">
        {links.map(([label, href]) => href === "/collections/all"
          ? <CatalogMenu id="desktop-catalog-navigation" key={href} />
          : <Link href={href} key={href}>{label}</Link>)}
      </nav>
      <div className="header-actions"><Link href="/search" aria-label="Buscar"><Search /></Link><Link href="/account" aria-label="Cuenta"><UserRound /></Link><Link className="cart-icon-link" href="/cart" aria-label={`Carrito, ${cartCount} productos`}><ShoppingBag />{cartCount > 0 && <span className="cart-count">{cartCount > 99 ? "99+" : cartCount}</span>}</Link></div>
    </header>

    {open && <div className="mobile-navigation-layer">
      <button className="mobile-navigation-backdrop" type="button" aria-label="Cerrar menú" onClick={() => setOpen(false)} />
      <aside className="mobile-navigation" id="mobile-navigation" aria-label="Menú principal">
        <div className="mobile-navigation-heading"><Image src="/images/logo-lojanias.png" alt="Lojanías" width={84} height={84} /><button type="button" aria-label="Cerrar menú" onClick={() => setOpen(false)}><X /></button></div>
        <nav>{links.map(([label, href]) => href === "/collections/all"
          ? <CatalogMenu id="mobile-catalog-navigation" key={href} onNavigate={() => setOpen(false)} />
          : <Link href={href} key={href} onClick={() => setOpen(false)}>{label}<span>→</span></Link>)}</nav>
        <div className="mobile-navigation-footer"><p>Café de Loja, tostado en origen.</p><a href="https://wa.me/593981949036">WhatsApp · +593 98 194 9036</a></div>
      </aside>
    </div>}
  </>;
}
