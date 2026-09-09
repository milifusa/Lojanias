"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";

export async function signOutAdmin() {
  const { supabase } = await requireAdmin();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

