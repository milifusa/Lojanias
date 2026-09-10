import Link from "next/link";
import { AdminNavigation } from "@/components/admin-navigation";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

const statusNames: Record<string, string> = {
  pending: "Nuevo",
  payment_pending: "Pago pendiente",
  paid: "Pagado",
  preparing: "En preparación",
  ready: "Listo para entregar",
  shipped: "Enviado",
  completed: "Completado",
  cancelled: "Cancelado",
};

const fulfillmentNames: Record<string, string> = { pickup: "Retiro en tienda", delivery: "Entrega a domicilio" };
const paymentNames: Record<string, string> = { transfer: "Transferencia", pickup: "Pago al retirar", cash: "Efectivo" };

export default async function AdminOrdersPage() {
  const { supabase } = await requireAdmin();
  const { data: orders } = await supabase.from("orders").select("id,order_number,customer_name,email,status,total_cents,currency,created_at,fulfillment_method,payment_provider").order("created_at", { ascending: false }).limit(100);
  const pending = orders?.filter((order) => !["completed", "cancelled"].includes(order.status)).length ?? 0;
  return <main className="admin-shell">
    <AdminNavigation />
    <div className="admin-back admin-page-heading"><Link href="/admin">← Resumen</Link><p className="admin-eyebrow">Ventas de la tienda</p><h1>Pedidos y entregas</h1><p>Abre cada pedido para confirmar el pago, actualizar su preparación y coordinar la entrega o el retiro.</p></div>
    {!!orders?.length && <section className="admin-metrics admin-metrics--orders"><article><span>Pedidos recibidos</span><strong>{orders.length}</strong><small>últimos registros</small></article><article className={pending ? "attention" : ""}><span>Por atender</span><strong>{pending}</strong><small>requieren seguimiento</small></article></section>}
    <div className="admin-table"><div className="admin-table-head"><span>N.º</span><span>Cliente y entrega</span><span>Estado</span><span>Total</span></div>{orders?.map((order) => <Link href={`/admin/orders/${order.id}`} key={order.id}><strong>#{order.order_number}</strong><span>{order.customer_name || order.email}<small>{fulfillmentNames[order.fulfillment_method] ?? order.fulfillment_method} · {paymentNames[order.payment_provider] ?? order.payment_provider}</small></span><em className={`admin-order-status admin-order-status--${order.status}`}>{statusNames[order.status] ?? order.status}</em><b>{(order.total_cents / 100).toLocaleString("es-EC", { style: "currency", currency: order.currency })}</b></Link>)}</div>{!orders?.length && <div className="admin-empty"><h2>Aún no hay pedidos</h2><p>Cuando un cliente termine una compra, el pedido aparecerá aquí con su forma de pago y entrega.</p></div>}
  </main>;
}
