"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, FileText, Images, LayoutDashboard, Package, Settings, ShoppingBag } from "lucide-react";

const items = [
  { label: "Resumen", href: "/admin", icon: LayoutDashboard },
  { label: "Productos", href: "/admin/products", icon: Package },
  { label: "Páginas", href: "/admin/content", icon: FileText },
  { label: "Blog", href: "/admin/blog", icon: BookOpen },
  { label: "Imágenes", href: "/admin/media", icon: Images },
  { label: "Pedidos", href: "/admin/orders", icon: ShoppingBag },
  { label: "Ajustes", href: "/admin/settings", icon: Settings },
];

export function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav className="admin-navigation" aria-label="Secciones de administración">
      {items.map(({ label, href, icon: Icon }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link className={active ? "active" : ""} href={href} key={href}>
            <Icon aria-hidden="true" size={17} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
