"use client";

import { usePathname, useRouter } from "next/navigation";
import { startTransition, useCallback, useEffect, useRef, useState } from "react";

type LiveStatusResponse = {
  version: string;
  catalogVersion: string | null;
};

type SyncNotice =
  | { kind: "version"; version: string }
  | { kind: "catalog"; catalogVersion: string }
  | null;

const POLL_INTERVAL_MS = 6000;
const REFRESH_COOLDOWN_MS = 1000;
const RELOAD_GUARD_KEY = "lojanias_auto_reload";
const RELOAD_GUARD_MS = 20000;
const SUBMIT_GUARD_MS = 15000;
const CHANNEL_NAME = "lojanias-live-sync";

function isTrackedForm(target: EventTarget | null): HTMLFormElement | null {
  if (!(target instanceof Element)) return null;
  const form = target.closest("form");
  if (!form || form.hasAttribute("data-live-sync-ignore")) return null;
  return form;
}

function hasSelectedFiles(): boolean {
  const inputs = document.querySelectorAll('form input[type="file"]');
  for (const input of inputs) {
    if (input instanceof HTMLInputElement && input.files && input.files.length > 0) {
      if (!input.closest("form[data-live-sync-ignore]")) return true;
    }
  }
  return false;
}

function isEditingFormField(): boolean {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return false;
  if (!isTrackedForm(active)) return false;
  const tag = active.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || active.isContentEditable;
}

function canAutoReload(targetVersion: string): boolean {
  try {
    const raw = window.sessionStorage.getItem(RELOAD_GUARD_KEY);
    if (raw) {
      const separator = raw.lastIndexOf(":");
      if (separator > 0) {
        const previousVersion = raw.slice(0, separator);
        const previousTime = Number(raw.slice(separator + 1));
        if (previousVersion === targetVersion && Date.now() - previousTime < RELOAD_GUARD_MS) {
          return false;
        }
      }
    }
    window.sessionStorage.setItem(RELOAD_GUARD_KEY, `${targetVersion}:${Date.now()}`);
  } catch {
    return false;
  }
  return true;
}

export function LiveSync({ initialVersion }: { initialVersion: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const isCheckout = pathname.startsWith("/checkout");

  const [notice, setNotice] = useState<SyncNotice>(null);

  const baselineVersionRef = useRef(initialVersion);
  const catalogVersionRef = useRef<string | null>(null);
  const dirtyRef = useRef(false);
  const submittingRef = useRef(false);
  const submitTimerRef = useRef<number | null>(null);
  const inFlightRef = useRef(false);
  const lastRefreshAtRef = useRef(0);
  const dismissedVersionRef = useRef<string | null>(null);
  const dismissedCatalogRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);

  const pathnameRef = useRef(pathname);
  const isAdminRef = useRef(isAdmin);
  const isCheckoutRef = useRef(isCheckout);

  useEffect(() => {
    pathnameRef.current = pathname;
    isAdminRef.current = isAdmin;
    isCheckoutRef.current = isCheckout;
    dirtyRef.current = false;
    submittingRef.current = false;
    if (submitTimerRef.current !== null) {
      window.clearTimeout(submitTimerRef.current);
      submitTimerRef.current = null;
    }
  }, [pathname, isAdmin, isCheckout]);

  const hasUnsavedWork = useCallback(() => {
    return dirtyRef.current || submittingRef.current || hasSelectedFiles() || isEditingFormField();
  }, []);

  const checkStatus = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/live-status", {
        method: "GET",
        cache: "no-store",
        headers: { "Cache-Control": "no-cache" },
        signal: controller.signal,
      });
      if (!response.ok) return;
      const data = (await response.json()) as Partial<LiveStatusResponse>;
      if (typeof data.version !== "string" || !data.version) return;

      if (data.version !== baselineVersionRef.current) {
        if (hasUnsavedWork()) {
          if (dismissedVersionRef.current !== data.version) {
            setNotice({ kind: "version", version: data.version });
          }
          return;
        }
        if (canAutoReload(data.version)) {
          window.location.reload();
          return;
        }
        if (dismissedVersionRef.current !== data.version) {
          setNotice({ kind: "version", version: data.version });
        }
        return;
      }

      if (typeof data.catalogVersion !== "string" || !data.catalogVersion) return;

      if (catalogVersionRef.current === null) {
        catalogVersionRef.current = data.catalogVersion;
        return;
      }

      if (data.catalogVersion !== catalogVersionRef.current) {
        const nextCatalogVersion = data.catalogVersion;
        catalogVersionRef.current = nextCatalogVersion;
        channelRef.current?.postMessage({
          type: "catalog-updated",
          catalogVersion: nextCatalogVersion,
        });

        if (isAdminRef.current && hasUnsavedWork()) {
          return;
        }

        if (isCheckoutRef.current && hasUnsavedWork()) {
          if (dismissedCatalogRef.current !== nextCatalogVersion) {
            setNotice({ kind: "catalog", catalogVersion: nextCatalogVersion });
          }
          return;
        }

        const now = Date.now();
        if (now - lastRefreshAtRef.current < REFRESH_COOLDOWN_MS) return;
        lastRefreshAtRef.current = now;
        startTransition(() => {
          router.refresh();
        });
      }
    } catch {
      // Ignore transient network errors or aborted requests.
    } finally {
      inFlightRef.current = false;
    }
  }, [hasUnsavedWork, router]);

  useEffect(() => {
    const onInputOrChange = (event: Event) => {
      if (isTrackedForm(event.target)) {
        dirtyRef.current = true;
      }
    };

    const onSubmit = (event: Event) => {
      if (isTrackedForm(event.target)) {
        submittingRef.current = true;
        if (submitTimerRef.current !== null) {
          window.clearTimeout(submitTimerRef.current);
        }
        submitTimerRef.current = window.setTimeout(() => {
          submittingRef.current = false;
          submitTimerRef.current = null;
        }, SUBMIT_GUARD_MS);
      }
    };

    const onReset = (event: Event) => {
      if (isTrackedForm(event.target)) {
        dirtyRef.current = false;
      }
    };

    document.addEventListener("input", onInputOrChange, true);
    document.addEventListener("change", onInputOrChange, true);
    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("reset", onReset, true);

    return () => {
      document.removeEventListener("input", onInputOrChange, true);
      document.removeEventListener("change", onInputOrChange, true);
      document.removeEventListener("submit", onSubmit, true);
      document.removeEventListener("reset", onReset, true);
    };
  }, []);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      void checkStatus();
    }, 0);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void checkStatus();
      }
    }, POLL_INTERVAL_MS);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void checkStatus();
      }
    };
    const onFocusOrOnline = () => {
      void checkStatus();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocusOrOnline);
    window.addEventListener("online", onFocusOrOnline);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = channel;
      channel.addEventListener("message", (event: MessageEvent<{ type?: string; catalogVersion?: string }>) => {
        if (
          event.data?.type === "catalog-updated" &&
          event.data.catalogVersion &&
          event.data.catalogVersion !== catalogVersionRef.current
        ) {
          void checkStatus();
        }
      });
    }

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onFocusOrOnline);
      window.removeEventListener("online", onFocusOrOnline);
      abortRef.current?.abort();
      if (channel) {
        channel.close();
        channelRef.current = null;
      }
    };
  }, [checkStatus]);

  useEffect(() => {
    const navTimer = window.setTimeout(() => {
      void checkStatus();
    }, 150);
    return () => window.clearTimeout(navTimer);
  }, [pathname, checkStatus]);

  if (!notice) return null;

  const isVersionNotice = notice.kind === "version";

  return (
    <aside className="live-sync-banner" role="status" aria-live="polite">
      <div>
        <strong>{isVersionNotice ? "Nueva versión disponible" : "Catálogo actualizado"}</strong>
        <p>
          {isVersionNotice
            ? isAdmin
              ? "Guarda tus cambios antes de actualizar para no perder tu formulario."
              : "Actualiza la página para cargar la versión más reciente."
            : "Se actualizaron productos o precios. Revisa tu pedido antes de confirmar."}
        </p>
      </div>
      <div className="live-sync-actions">
        <button
          className="live-sync-primary"
          type="button"
          onClick={() => {
            if (isVersionNotice) {
              window.location.reload();
              return;
            }
            setNotice(null);
            startTransition(() => {
              router.refresh();
            });
          }}
        >
          {isVersionNotice ? "Actualizar ahora" : "Actualizar"}
        </button>
        <button
          className="live-sync-dismiss"
          type="button"
          onClick={() => {
            if (notice.kind === "version") {
              dismissedVersionRef.current = notice.version;
            } else {
              dismissedCatalogRef.current = notice.catalogVersion;
            }
            setNotice(null);
          }}
        >
          {isVersionNotice ? "Más tarde" : "Cerrar"}
        </button>
      </div>
    </aside>
  );
}
