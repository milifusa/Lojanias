import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";
export default async function AdminOrdersPage() {
  const { supabase } = await requireAdmin();
  const { data: orders } = await supabase.from("orders").select("id,order_number,email,status,total_cents,currency,created_at").order("created_at", { ascending: false }).limit(100);
  return <main className="admin-shell"><div className="admin-back"><Link href="/admin">← Panel</Link><h1>Pedidos</h1></div><div className="admin-table"><div className="admin-table-head"><span>N.º</span><span>Cliente</span><span>Estado</span><span>Total</span></div>{orders?.map((order) => <div key={order.id}><strong>#{order.order_number}</strong><span>{order.email}</span><em>{order.status}</em><b>{(order.total_cents / 100).toLocaleString("es-EC", { style: "currency", currency: order.currency })}</b></div>)}</div>{!orders?.length && <div className="admin-empty"><h2>Aún no hay pedidos</h2><p>Las nuevas compras aparecerán aquí.</p></div>}</main>;
}

