import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";
const names:Record<string,[string,string]> = { content:["Páginas","Edita la portada, el menú, contacto y empresas."], blog:["Blog","Crea artículos y cambia sus imágenes."], media:["Biblioteca de imágenes","Sube y organiza fotografías del sitio."], orders:["Pedidos","Consulta pagos, preparación y entrega."], settings:["Configuración","Actualiza datos del negocio, horarios y SEO."] };
export default async function AdminSectionPage({params}:PageProps<"/admin/[section]">) { await requireAdmin(); const {section}=await params; const info=names[section]; if(!info) notFound(); return <main className="admin-shell"><div className="admin-back"><Link href="/admin">← Panel</Link><h1>{info[0]}</h1><p>{info[1]}</p></div><div className="admin-empty"><h2>Módulo preparado</h2><p>Se activará al conectar e importar el proyecto de Supabase.</p></div></main>; }
