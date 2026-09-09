"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";

export async function updateOrder(formData:FormData){
  const {supabase}=await requireAdmin();
  const id=String(formData.get("id"));
  const {error}=await supabase.from("orders").update({status:String(formData.get("status")),transfer_status:String(formData.get("transfer_status")),admin_notes:String(formData.get("admin_notes")??"")}).eq("id",id);
  if(error)throw new Error(error.message);
  revalidatePath("/admin/orders");
  redirect("/admin/orders");
}

