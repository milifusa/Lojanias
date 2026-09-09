import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin-login-form";

export const metadata = { title:"Administración" };
export default function AdminLoginPage() { return <Suspense><AdminLoginForm /></Suspense>; }
