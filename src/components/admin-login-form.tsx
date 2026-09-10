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
  const [email,setEmail] = useState("");
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const supabase = createClient();
      const {error} = await supabase.auth.signInWithPassword({email:String(form.get("email")),password:String(form.get("password"))});
      if(error) throw error;
      router.push("/admin"); router.refresh();
    } catch(error) {
      const detail = error instanceof Error ? error.message.toLowerCase() : "";
      setMessage(detail.includes("invalid login credentials")
        ? "El correo o la contraseña no coinciden. Revisa los datos o usa “Recuperar contraseña”."
        : detail.includes("email not confirmed")
          ? "Este correo todavía no ha terminado su activación. Solicita un enlace nuevo."
          : "No se pudo iniciar sesión. Inténtalo nuevamente en unos segundos.");
    }
    finally { setLoading(false); }
  }

  async function recoverPassword() {
    if (!email.trim()) {
      setMessage("Escribe primero tu correo electrónico para enviarte la recuperación.");
      return;
    }
    setLoading(true);
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin/activate`,
    });
    setMessage(error
      ? "No pudimos enviar la recuperación en este momento. Solicita un enlace nuevo al administrador."
      : "Te enviamos un enlace para crear una nueva contraseña. Revisa también la carpeta de correo no deseado.");
    setLoading(false);
  }

  return <div className="admin-login"><div className="admin-login-card"><Image src="/images/logo-lojanias.png" alt="Lojanías" width={120} height={120} priority /><p>Administración</p><h1>Acceso al sitio</h1><form onSubmit={submit}><label>Correo electrónico<input name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" /></label><label>Contraseña<input name="password" type="password" required autoComplete="current-password" /></label>{message && <div className="login-message" role="status">{message}</div>}<button disabled={loading}>{loading ? "Procesando..." : "Iniciar sesión"}</button><button className="admin-recovery-button" type="button" onClick={recoverPassword} disabled={loading}>Recuperar contraseña</button></form><Link href="/">← Volver a la tienda</Link></div></div>;
}
