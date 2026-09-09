import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getCatalogProducts } from "@/lib/catalog";
import { getCheckoutSettings } from "@/lib/checkout";
import type { CartItem } from "@/lib/cart";

type OrderRequest={customer:{name:string;email:string;phone:string};items:CartItem[];fulfillment:"pickup"|"delivery";payment:"bank_transfer"|"pay_on_pickup";locationId?:string;pickupDate?:string;pickupTime?:string;address?:string;notes?:string};

export async function POST(request:Request){
  try{
    const body=await request.json() as OrderRequest;
    if(!body.customer?.name || !body.customer?.email || !body.customer?.phone || !Array.isArray(body.items) || !body.items.length)return NextResponse.json({error:"Completa tus datos y agrega productos al carrito."},{status:400});
    if(body.fulfillment==="delivery" && !body.address)return NextResponse.json({error:"Indica la dirección de entrega."},{status:400});
    if(body.fulfillment==="pickup" && (!body.locationId || !body.pickupDate || !body.pickupTime))return NextResponse.json({error:"Selecciona lugar, fecha y hora de retiro."},{status:400});
    if(body.fulfillment==="delivery" && body.payment==="pay_on_pickup")return NextResponse.json({error:"El pago al retirar solo está disponible para retiro en tienda."},{status:400});

    const catalog=await getCatalogProducts();
    const verifiedItems=body.items.map((item)=>{
      const product=catalog.find((candidate)=>candidate.handle===item.handle);
      const variant=product?.variants.find((candidate)=>candidate.title===item.variant) ?? product?.variants[0];
      if(!product || !variant || !variant.available)throw new Error(`El producto ${item.title} ya no está disponible.`);
      const quantity=Math.max(1,Math.min(99,Math.round(Number(item.quantity))));
      const unitPriceCents=Math.round(Number(variant.price)*100);
      return {productName:product.title,variantName:variant.title,quantity,unitPriceCents,totalCents:unitPriceCents*quantity};
    });
    const settings=await getCheckoutSettings();
    const subtotalCents=verifiedItems.reduce((sum,item)=>sum+item.totalCents,0);
    const shippingCents=body.fulfillment==="delivery"?Math.round(settings.delivery.fee*100):0;
    const totalCents=subtotalCents+shippingCents;
    const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
    const localReference=`WEB-${Date.now().toString().slice(-8)}`;

    if(!url || !serviceKey)return NextResponse.json({ok:true,persisted:false,orderNumber:localReference,totalCents});

    const supabase=createClient(url,serviceKey,{auth:{persistSession:false}});
    const location=settings.pickupLocations.find((item)=>item.id===body.locationId);
    const {data:order,error}=await supabase.from("orders").insert({
      customer_name:body.customer.name,email:body.customer.email,phone:body.customer.phone,status:"pending",currency:"USD",subtotal_cents:subtotalCents,shipping_cents:shippingCents,total_cents:totalCents,fulfillment_method:body.fulfillment,payment_provider:body.payment,notes:body.notes || null,shipping_address:body.fulfillment==="delivery"?{address:body.address}:null,fulfillment_details:body.fulfillment==="pickup"?{locationId:body.locationId,locationName:location?.name,address:location?.address,date:body.pickupDate,time:body.pickupTime}:{address:body.address,zones:settings.delivery.zones},transfer_status:body.payment==="bank_transfer"?"pending":"not_required"
    }).select("id,order_number").single();
    if(error || !order)throw new Error(error?.message ?? "No se pudo registrar el pedido.");
    const {error:itemsError}=await supabase.from("order_items").insert(verifiedItems.map((item)=>({order_id:order.id,product_name:item.productName,variant_name:item.variantName,quantity:item.quantity,unit_price_cents:item.unitPriceCents,total_cents:item.totalCents})));
    if(itemsError)throw new Error(itemsError.message);
    return NextResponse.json({ok:true,persisted:true,orderNumber:String(order.order_number),totalCents});
  }catch(error){return NextResponse.json({error:error instanceof Error?error.message:"No se pudo procesar el pedido."},{status:500})}
}

