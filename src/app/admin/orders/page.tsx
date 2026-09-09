import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";
export default async function AdminOrdersPage() {
  const { supabase } = await requireAdmin();
  const { data: orders } = await supabase.from("orders").select("id,order_number,customer_name,email,status,total_cents,currency,created_at,fulfillment_method,payment_provider").order("created_at", { ascending: false }).limit(100);
  return <main className="admin-shell"><div className="admin-back"><Link href="/admin">← Panel</Link><h1>Pedidos y entregas</h1><p>Confirma pagos, preparación, retiros y entregas.</p></div><div className="admin-table"><div className="admin-table-head"><span>N.º</span><span>Cliente</span><span>Estado</span><span>Total</span></div>{orders?.map((order) => <Link href={`/admin/orders/${order.id}`} key={order.id}><strong>#{order.order_number}</strong><span>{order.customer_name || order.email}<small>{order.fulfillment_method} · {order.payment_provider}</small></span><em>{order.status}</em><b>{(order.total_cents / 100).toLocaleString("es-EC", { style: "currency", currency: order.currency })}</b></Link>)}</div>{!orders?.length && <div className="admin-empty"><h2>Aún no hay pedidos</h2><p>Las nuevas compras aparecerán aquí.</p></div>}</main>;
}
