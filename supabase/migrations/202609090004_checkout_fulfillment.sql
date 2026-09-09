alter table public.orders
  add column customer_name text,
  add column fulfillment_details jsonb not null default '{}'::jsonb,
  add column admin_notes text,
  add column transfer_status text not null default 'not_required'
    check (transfer_status in ('not_required', 'pending', 'verified', 'rejected'));

create index orders_fulfillment_idx
on public.orders(fulfillment_method, status, created_at desc);

insert into public.site_settings (key, value) values
  ('public.checkout', '{
    "whatsapp": "+593981949036",
    "bank": {
      "bankName": "",
      "accountType": "Cuenta de ahorros",
      "accountNumber": "",
      "accountHolder": "",
      "identity": "",
      "instructions": "Envía el comprobante por WhatsApp indicando tu número de pedido."
    },
    "pickupLocations": [
      {
        "id": "cafeteria-loja",
        "name": "Cafetería Lojanías",
        "address": "Bernardo Valdivieso, entre Catacocha y Leopoldo Palacios · Loja",
        "hours": "Lunes a viernes: 09:00–12:00 y 16:00–21:00. Sábados: 16:00–21:00.",
        "enabled": true
      }
    ],
    "delivery": {
      "enabled": true,
      "fee": 0,
      "zones": "Loja. Otros destinos se confirman por WhatsApp.",
      "estimatedTime": "El tiempo se confirma después de recibir el pedido."
    }
  }'::jsonb)
on conflict (key) do nothing;

