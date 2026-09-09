import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { signOutAdmin } from "./actions";

export const dynamic = "force-dynamic";
const sections = [
  ["Productos","/admin/products","Precios, variantes, inventario y fotografías"],
  ["Páginas","/admin/content","Portada, menú, contacto y empresas"],
  ["Blog","/admin/blog","Artículos, portadas y publicación"],
  ["Biblioteca","/admin/media","Todas las imágenes del sitio"],
  ["Pedidos","/admin/orders","Ventas, pagos y entregas"],
  ["Configuración","/admin/settings","Datos del negocio, horarios y SEO"],
];
export default async function AdminPage() { const {profile}=await requireAdmin(); return <main className="admin-shell"><header><div><p>Lojanías</p><h1>Panel de administración</h1></div><div><span>{profile.full_name ?? "Administrador"}</span><Link href="/">Ver tienda</Link><form action={signOutAdmin}><button className="admin-logout">Salir</button></form></div></header><section className="admin-welcome"><h2>Todo el sitio, en un solo lugar.</h2><p>Administra el catálogo, las imágenes y el contenido sin editar código.</p></section><div className="admin-grid">{sections.map(([title,href,text]) => <Link href={href} key={href}><span>Administrar</span><h2>{title}</h2><p>{text}</p><strong>Abrir →</strong></Link>)}</div></main>; }
