import { hashPassword } from "../src/lib/auth/password";
import { db } from "../src/lib/db";

async function main() {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password || password.length < 12) {
        throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (password must be at least 12 characters)");
    }

    db.prepare(
        `INSERT INTO admin_users (email, password_hash) VALUES (?, ?)
     ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash`,
    ).run(email, await hashPassword(password));

    console.log(`Admin ${email} is ready.`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});