import { db } from "@/lib/db";

export async function findAdminByEmail(email: string) {
    const row = db
        .prepare("SELECT id, password_hash FROM admin_users WHERE email = ?")
        .get(email) as { id: number; password_hash: string } | undefined;

    return row ?? null;
}