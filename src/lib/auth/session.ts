import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

const COOKIE_NAME = "nx_admin_session";
const COOKIE_PATH = "/admin";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // one week

export interface AdminSession {
    adminId: number;
    expiresAt: number;
}

function sign(payload: string): string {
    const secret = process.env.ADMIN_SESSION_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters");
    }
    return createHmac("sha256", secret).update(payload).digest("base64url");
}

function encodeSession(adminId: number): string {
    const payload = `${adminId}.${Date.now() + MAX_AGE_SECONDS * 1000}`;
    return `${payload}.${sign(payload)}`;
}

function decodeSession(token: string): AdminSession | null {
    const [adminIdPart, expiresPart, signature] = token.split(".");
    if (!adminIdPart || !expiresPart || !signature) return null;

    const expected = Buffer.from(sign(`${adminIdPart}.${expiresPart}`));
    const given = Buffer.from(signature);
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;

    const adminId = Number(adminIdPart);
    const expiresAt = Number(expiresPart);
    if (!Number.isInteger(adminId) || !Number.isFinite(expiresAt)) return null;
    if (expiresAt < Date.now()) return null;

    return { adminId, expiresAt };
}

export async function startSession(adminId: number): Promise<void> {
    const store = await cookies();
    store.set(COOKIE_NAME, encodeSession(adminId), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: COOKIE_PATH,
        maxAge: MAX_AGE_SECONDS,
    });
}

export async function endSession(): Promise<void> {
    const store = await cookies();
    store.set(COOKIE_NAME, "", { httpOnly: true, path: COOKIE_PATH, maxAge: 0 });
}

export async function getSession(): Promise<AdminSession | null> {
    // Marks this as request-time data, so the Date.now() check in decodeSession
    // is never evaluated while Next.js prerenders the page.
    await connection();

    const store = await cookies();
    const token = store.get(COOKIE_NAME)?.value;
    return token ? decodeSession(token) : null;
}

/** Call at the top of every protected page. Redirects to the login page if not signed in. */
export async function requireAdmin(): Promise<AdminSession> {
    const session = await getSession();
    if (!session) redirect("/admin/login");
    return session;
}