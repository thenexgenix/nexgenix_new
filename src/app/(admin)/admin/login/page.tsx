import { Suspense } from "react";
import {
    alertError,
    ambient,
    button,
    eyebrow,
    fieldLabel,
    glass,
    input,
    muted,
    pageTitle,
    shell,
} from "@/components/admin/styles";
import { loginAction } from "./actions";

type LoginProps = {
    searchParams: Promise<{ error?: string }>;
};

export default function LoginPage({ searchParams }: LoginProps) {
    return (
        <div className={`${shell} grid place-items-center p-6`}>
            <div className={ambient} />
            <Suspense fallback={null}>
                <LoginCard searchParams={searchParams} />
            </Suspense>
        </div>
    );
}

async function LoginCard({ searchParams }: LoginProps) {
    const { error } = await searchParams;

    return (
        <section className={`${glass} w-[min(420px,100%)] rounded-[28px] px-9 py-10`}>
            <span className={eyebrow}>Admin</span>
            <h1 className={pageTitle}>Sign in</h1>
            <p className={muted}>Manage the NexGenix portfolio.</p>

            {error === "invalid" && (
                <p role="alert" className={alertError}>
                    Email or password is incorrect.
                </p>
            )}

            <form action={loginAction} className="mt-7 grid gap-[18px]">
                <label className={fieldLabel}>
                    Email
                    <input
                        className={input}
                        name="email"
                        type="email"
                        required
                        autoComplete="username"
                        placeholder="you@nexgenix.com"
                    />
                </label>

                <label className={fieldLabel}>
                    Password
                    <input
                        className={input}
                        name="password"
                        type="password"
                        required
                        autoComplete="current-password"
                        placeholder="••••••••"
                    />
                </label>

                <button type="submit" className={`${button({ variant: "primary", size: "lg" })} w-full`}>
                    Sign in
                </button>
            </form>
        </section>
    );
}