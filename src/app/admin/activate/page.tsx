import { Suspense } from "react";
import { AdminActivationForm } from "@/components/admin-activation-form";

export const metadata = { title: "Activar acceso administrativo" };

export default function AdminActivationPage() {
  return (
    <Suspense>
      <AdminActivationForm />
    </Suspense>
  );
}
