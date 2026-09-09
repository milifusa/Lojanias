import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { updateOrder } from "../actions";

export const dynamic="force-dynamic";
export default async function AdminOrderPage({params}:PageProps<"/admin/orders/[id]">){
  const {id}=await params;const {supabase}=await requireAdmin();
  const {data:order}=await supabase.from("orders").select("*,order_items(*)").eq("id",id).single();
  if(!order)notFound();
  const fulfillment=(order.fulfillment_details??{}) as Record<string,string>;
  return <main className="admin-shell"><div className="admin-back"><Link href="/admin/orders">← Pedidos</Link><h1>Pedido #{order.order_number}</h1></div><div className="admin-order-layout"><section className="admin-order-card"><h2>Cliente</h2><p><strong>{order.customer_name}</strong><br/>{order.email}<br/>{order.phone}</p><h2>Entrega o retiro</h2><p><strong>{order.fulfillment_method==="pickup"?"Retiro en tienda":"Entrega a domicilio"}</strong><br/>{fulfillment.locationName || fulfillment.address || order.shipping_address?.address}<br/>{fulfillment.date && `${fulfillment.date} · ${fulfillment.time}`}</p><h2>Productos</h2>{order.order_items?.map((item:{id:string;product_name:string;variant_name:string;quantity:number;total_cents:number})=><div className="admin-order-item" key={item.id}><span>{item.quantity} × {item.product_name}<small>{item.variant_name}</small></span><strong>${(item.total_cents/100).toFixed(2)}</strong></div>)}<div className="admin-order-total"><span>Total</span><strong>${(order.total_cents/100).toFixed(2)} {order.currency}</strong></div></section><form className="admin-form" action={updateOrder}><input type="hidden" name="id" value={order.id}/><h2>Administrar pedido</h2><label>Estado<select name="status" defaultValue={order.status}><option value="pending">Pendiente</option><option value="payment_pending">Esperando pago</option><option value="paid">Pagado</option><option value="preparing">En preparación</option><option value="ready">Listo para retirar</option><option value="shipped">En camino</option><option value="delivered">Entregado</option><option value="cancelled">Cancelado</option><option value="refunded">Reembolsado</option></select></label><label>Transferencia<select name="transfer_status" defaultValue={order.transfer_status}><option value="not_required">No requerida</option><option value="pending">Por verificar</option><option value="verified">Verificada</option><option value="rejected">Rechazada</option></select></label><label>Notas internas<textarea name="admin_notes" defaultValue={order.admin_notes??""} rows={6}/></label><button>Guardar cambios</button></form></div></main>;
}

