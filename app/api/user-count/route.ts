import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers();
    if (error) return NextResponse.json({ count: 0 });
    return NextResponse.json({ count: data.users.length });
  } catch {
    return NextResponse.json({ count: 0 });
  }
}
