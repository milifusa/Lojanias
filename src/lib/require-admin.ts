import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    redirect("/admin/login?setup=required");
  }
  const supabase = await createClient();
  const { data:{ user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data:profile } = await supabase.from("profiles").select("role,full_name").eq("id",user.id).single();
  if (profile?.role !== "admin") redirect("/admin/login?error=unauthorized");
  return { supabase,user,profile };
}
