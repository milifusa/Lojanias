"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export function AdminActivationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = useMemo(() => createClient(), []);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("Validando tu invitación...");

  useEffect(() => {
    let active = true;

    async function prepareSession() {
      const hash = new URLSearchParams(window.location.hash.slice(1));
      const accessToken = hash.get("access_token");
      const refreshToken = hash.get("refresh_token");
      const code = searchParams.get("code");

      if (accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
        if (error && active) {
          setMessage("El enlace de invitación no es válido o ya venció. Solicita uno nuevo.");
          return;
        }
      } else if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error && active) {
          setMessage("El enlace de invitación no es válido o ya venció. Solicita uno nuevo.");
          return;
        }
      }

      const { data, error } = await supabase.auth.getSession();
      if (!active) return;

      if (error || !data.session) {
        setMessage("El enlace de invitación no es válido o ya venció. Solicita uno nuevo.");
        return;
      }

      setReady(true);
      setMessage("");
    }

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active && session) {
        setReady(true);
        setMessage("");
      }
    });

    void prepareSession();

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, [searchParams, supabase]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmation = String(form.get("confirmation") ?? "");

    if (password.length < 8) {
      setMessage("La contraseña debe tener al menos 8 caracteres.");
      setLoading(false);
      return;
    }

    if (password !== confirmation) {
      setMessage("Las contraseñas no coinciden.");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setMessage(error.message || "No se pudo guardar la contraseña.");
      setLoading(false);
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <Image src="/images/logo-lojanias.png" alt="Lojanías" width={120} height={120} priority />
        <p>Administración</p>
        <h1>Activa tu acceso</h1>
        {ready ? (
          <form onSubmit={submit}>
            <label>
              Nueva contraseña
              <input name="password" type="password" minLength={8} required autoComplete="new-password" />
            </label>
            <label>
              Confirma la contraseña
              <input name="confirmation" type="password" minLength={8} required autoComplete="new-password" />
            </label>
            {message && <div className="login-message">{message}</div>}
            <button disabled={loading}>{loading ? "Guardando..." : "Activar cuenta"}</button>
          </form>
        ) : (
          <div className="login-message">{message}</div>
        )}
        <Link href="/admin/login">← Volver al inicio de sesión</Link>
      </div>
    </div>
  );
}
