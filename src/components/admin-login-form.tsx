"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message,setMessage] = useState(searchParams.get("setup") === "required" ? "Primero debemos conectar el proyecto de Supabase para activar el acceso." : searchParams.get("error") === "unauthorized" ? "Esta cuenta no tiene permisos administrativos." : searchParams.get("activated") === "true" ? "Tu acceso quedó activado. Ya puedes iniciar sesión." : "");
  const [loading,setLoading] = useState(false);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const supabase = createClient();
      const {error} = await supabase.auth.signInWithPassword({email:String(form.get("email")),password:String(form.get("password"))});
      if(error) throw error;
      router.push("/admin"); router.refresh();
    } catch(error) { setMessage(error instanceof Error ? error.message : "No se pudo iniciar sesión."); }
    finally { setLoading(false); }
  }
  return <div className="admin-login"><div className="admin-login-card"><Image src="/images/logo-lojanias.png" alt="Lojanías" width={120} height={120} priority /><p>Administración</p><h1>Acceso al sitio</h1><form onSubmit={submit}><label>Correo electrónico<input name="email" type="email" required autoComplete="email" /></label><label>Contraseña<input name="password" type="password" required autoComplete="current-password" /></label>{message && <div className="login-message">{message}</div>}<button disabled={loading}>{loading ? "Ingresando..." : "Iniciar sesión"}</button></form><Link href="/">← Volver a la tienda</Link></div></div>;
}
