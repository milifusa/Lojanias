import Image from "next/image";
import Link from "next/link";
import { Menu, Search, ShoppingBag, UserRound } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="header">
      <a className="mobile-menu" href="#menu" aria-label="Abrir menú"><Menu size={24} /></a>
      <Link className="logo" href="/" aria-label="Lojanías, inicio"><Image src="/images/logo-lojanias.png" alt="Lojanías Estación Café" width={100} height={100} priority /></Link>
      <nav id="menu" aria-label="Navegación principal">
        <Link href="/">Inicio</Link><Link href="/collections/all">Catálogo</Link><Link href="/pages/contact">Contacto</Link><Link href="/blogs/noticias">Blog</Link><Link href="/pages/menu-de-cafeteria">Menú Cafetería</Link><Link href="/pages/pedidos-mayoristas-y-eventos">Empresas y eventos</Link>
      </nav>
      <div className="header-actions"><Link href="/search" aria-label="Buscar"><Search /></Link><Link href="/account" aria-label="Cuenta"><UserRound /></Link><Link href="/cart" aria-label="Carrito"><ShoppingBag /></Link></div>
    </header>
  );
}
