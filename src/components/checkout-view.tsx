"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { CheckoutSettings } from "@/lib/checkout";
import { type CartItem, readCart, writeCart } from "@/lib/cart";

type Result={orderNumber:string;persisted:boolean;totalCents:number};

export function CheckoutView({settings}:{settings:CheckoutSettings}){
  const [items,setItems]=useState<CartItem[]>([]);
  const [loaded,setLoaded]=useState(false);
  const [fulfillment,setFulfillment]=useState<"pickup"|"delivery">("pickup");
  const [payment,setPayment]=useState<"bank_transfer"|"pay_on_pickup">("pay_on_pickup");
  const [submitting,setSubmitting]=useState(false);
  const [error,setError]=useState("");
  const [result,setResult]=useState<Result|null>(null);
  useEffect(()=>{const timer=window.setTimeout(()=>{setItems(readCart());setLoaded(true)},0);return()=>window.clearTimeout(timer)},[]);
  const subtotal=useMemo(()=>items.reduce((sum,item)=>sum+Number(item.price)*item.quantity,0),[items]);
  const shipping=fulfillment==="delivery"?settings.delivery.fee:0;
  const total=subtotal+shipping;

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setSubmitting(true);setError("");
    const form=new FormData(event.currentTarget);
    const payload={customer:{name:String(form.get("name")),email:String(form.get("email")),phone:String(form.get("phone"))},items,fulfillment,payment,locationId:String(form.get("location_id")??""),pickupDate:String(form.get("pickup_date")??""),pickupTime:String(form.get("pickup_time")??""),address:String(form.get("address")??""),notes:String(form.get("notes")??"")};
    try{const response=await fetch("/api/orders",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});const data=await response.json();if(!response.ok)throw new Error(data.error??"No se pudo procesar el pedido.");writeCart([]);setItems([]);setResult(data)}catch(caught){setError(caught instanceof Error?caught.message:"No se pudo procesar el pedido.")}finally{setSubmitting(false)}
  }

  if(!loaded)return <div className="cart-loading">Preparando tu compra…</div>;
  if(result){
    const message=`Hola Lojanías, quiero confirmar el pedido ${result.orderNumber} por $${(result.totalCents/100).toFixed(2)} USD. Forma de pago: ${payment==="bank_transfer"?"transferencia bancaria":"pago al retirar"}.`;
    return <div className="order-success"><span>Pedido recibido</span><h1>Gracias por tu compra</h1><p>Tu número de pedido es <strong>#{result.orderNumber}</strong>.</p>{payment==="bank_transfer"?<div className="bank-instructions"><h2>Realiza la transferencia</h2>{settings.bank.bankName?<><p><strong>{settings.bank.bankName}</strong> · {settings.bank.accountType}</p><p>Cuenta: <strong>{settings.bank.accountNumber}</strong></p><p>Titular: {settings.bank.accountHolder}</p>{settings.bank.identity&&<p>Identificación: {settings.bank.identity}</p>}<p>{settings.bank.instructions}</p></>:<p>Los datos bancarios serán confirmados por WhatsApp. No realices ningún pago hasta recibirlos.</p>}</div>:<p>Pagarás cuando retires el pedido en la ubicación seleccionada.</p>}{!result.persisted&&<p className="order-warning">Para terminar, envía el pedido por WhatsApp. La conexión con la base de datos aún está pendiente.</p>}<a className="lv-btn" href={`https://wa.me/${settings.whatsapp.replace(/\D/g,"")}?text=${encodeURIComponent(message)}`}>Confirmar por WhatsApp</a><Link className="order-back" href="/collections/all">Seguir comprando</Link></div>;
  }
  if(!items.length)return <div className="empty-state"><h2>Tu carrito está vacío</h2><p>Agrega al menos un producto antes de finalizar la compra.</p><Link className="lv-btn" href="/collections/all">Ver catálogo</Link></div>;

  return <form className="checkout-layout" onSubmit={submit}><div className="checkout-form">
    <section><span className="checkout-step">01</span><h2>Datos de contacto</h2><div className="checkout-fields"><label>Nombre completo<input name="name" required autoComplete="name" /></label><label>Correo electrónico<input name="email" type="email" required autoComplete="email" /></label><label>Teléfono / WhatsApp<input name="phone" type="tel" required autoComplete="tel" /></label></div></section>
    <section><span className="checkout-step">02</span><h2>¿Cómo recibes tu pedido?</h2><div className="choice-grid"><label className={fulfillment==="pickup"?"selected":""}><input type="radio" name="fulfillment" value="pickup" checked={fulfillment==="pickup"} onChange={()=>setFulfillment("pickup")}/><strong>Retiro en tienda</strong><span>Selecciona ubicación, fecha y hora.</span></label>{settings.delivery.enabled&&<label className={fulfillment==="delivery"?"selected":""}><input type="radio" name="fulfillment" value="delivery" checked={fulfillment==="delivery"} onChange={()=>{setFulfillment("delivery");setPayment("bank_transfer")}}/><strong>Entrega</strong><span>{settings.delivery.fee?`Costo: $${settings.delivery.fee.toFixed(2)}`:"Costo por confirmar"}</span></label>}</div>{fulfillment==="pickup"?<div className="checkout-fields"><label>Punto de retiro<select name="location_id" required>{settings.pickupLocations.filter((location)=>location.enabled).map((location)=><option value={location.id} key={location.id}>{location.name} · {location.address}</option>)}</select></label><div className="checkout-two"><label>Fecha<input name="pickup_date" type="date" required min={new Date().toISOString().split("T")[0]}/></label><label>Hora<input name="pickup_time" type="time" required/></label></div><div className="pickup-hours">{settings.pickupLocations.filter((location)=>location.enabled).map((location)=><p key={location.id}><strong>{location.name}:</strong> {location.hours}</p>)}</div></div>:<div className="checkout-fields"><label>Dirección completa<textarea name="address" rows={4} required/></label><p className="delivery-note"><strong>Zonas:</strong> {settings.delivery.zones}<br/><strong>Tiempo:</strong> {settings.delivery.estimatedTime}</p></div>}</section>
    <section><span className="checkout-step">03</span><h2>Forma de pago</h2><div className="choice-grid"><label className={payment==="bank_transfer"?"selected":""}><input type="radio" name="payment" value="bank_transfer" checked={payment==="bank_transfer"} onChange={()=>setPayment("bank_transfer")}/><strong>Transferencia bancaria</strong><span>Recibirás los datos para enviar el comprobante.</span></label>{fulfillment==="pickup"&&<label className={payment==="pay_on_pickup"?"selected":""}><input type="radio" name="payment" value="pay_on_pickup" checked={payment==="pay_on_pickup"} onChange={()=>setPayment("pay_on_pickup")}/><strong>Pagar al recoger</strong><span>Paga directamente al retirar en tienda.</span></label>}</div><label className="checkout-notes">Indicaciones adicionales<textarea name="notes" rows={3} placeholder="Observaciones para preparar o entregar tu pedido"/></label></section>
    {error&&<div className="checkout-error">{error}</div>}<button className="place-order" disabled={submitting}>{submitting?"Registrando pedido…":`Confirmar pedido · $${total.toFixed(2)} USD`}</button>
  </div><aside className="checkout-summary"><h2>Tu pedido</h2>{items.map((item)=><article key={`${item.handle}-${item.variantId}`}><div><Image src={item.image} alt={item.title} fill sizes="72px" unoptimized={item.image.startsWith("http")}/><span>{item.quantity}</span></div><p><strong>{item.title}</strong><small>{item.variant!=="Default Title"?item.variant:"Presentación única"}</small></p><b>${(Number(item.price)*item.quantity).toFixed(2)}</b></article>)}<dl><div><dt>Subtotal</dt><dd>${subtotal.toFixed(2)}</dd></div><div><dt>Entrega</dt><dd>{fulfillment==="pickup"?"Retiro":shipping?`$${shipping.toFixed(2)}`:"Por confirmar"}</dd></div><div><dt>Total</dt><dd>${total.toFixed(2)} USD</dd></div></dl><Link href="/cart">← Editar carrito</Link></aside></form>;
}

