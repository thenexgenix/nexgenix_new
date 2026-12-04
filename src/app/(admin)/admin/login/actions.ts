"use server";

import { redirect } from "next/navigation";
import { verifyPassword } from "@/lib/auth/password";
import { startSession } from "@/lib/auth/session";
import { findAdminByEmail } from "@/lib/auth/users";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  const admin = email ? await findAdminByEmail(email) : null;
  const valid =
    admin !== null && (await verifyPassword(password, admin.password_hash));

  if (!admin || !valid) redirect("/admin/login?error=invalid");

  await startSession(admin.id);
  redirect("/admin");
}
