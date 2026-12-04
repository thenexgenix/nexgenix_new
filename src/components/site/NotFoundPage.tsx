import Link from "next/link";

const displayFont = "[font-family:OMEGLE,Inter,Arial,sans-serif]";

const primaryButton =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-white/70 bg-[#f6f2f8] px-7 text-[15px] font-semibold text-[#210b35] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_26px_rgba(6,0,15,0.26)] transition duration-200 hover:-translate-y-1 hover:border-[#00d8ff]/70 hover:bg-white hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_16px_32px_rgba(6,0,15,0.3),0_0_22px_rgba(0,216,255,0.2)]";

const secondaryButton =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-white/25 bg-white/10 px-7 text-[15px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition duration-200 hover:-translate-y-px hover:border-[#00d8ff]/60 hover:bg-white/15";

export default function NotFoundPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 pb-24 pt-36 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_10%,rgba(142,55,255,0.28),transparent_45%),radial-gradient(ellipse_at_85%_90%,rgba(0,216,255,0.16),transparent_40%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] bg-[size:48px_48px] opacity-[0.06]"
      />

      <section className="w-full max-w-[560px] rounded-[32px] border border-white/25 bg-[linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.04))] px-8 py-10 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_0_40px_rgba(177,111,255,0.18)] backdrop-blur-xl sm:px-12">
        <span className="inline-flex items-center rounded-full border border-white/20 bg-white/[0.07] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
          Error 404
        </span>

        <p
          aria-hidden="true"
          className={`${displayFont} mt-6 bg-[linear-gradient(90deg,#ffffff,#00d8ff_55%,#8e37ff)] bg-clip-text text-[clamp(80px,14vw,128px)] leading-none text-transparent`}
        >
          404
        </p>

        <h1
          className={`${displayFont} mt-6 text-[clamp(28px,4vw,40px)] leading-tight`}
        >
          This page has wandered off
        </h1>

        <p className="mx-auto mt-4 max-w-[460px] text-base leading-relaxed text-white/70">
          The page you&apos;re looking for may have been removed, renamed, or
          never existed. Let&apos;s get you back on track.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/" className={primaryButton}>
            Back to home
          </Link>
          <Link href="/work" className={secondaryButton}>
            View our projects
          </Link>
        </div>
      </section>
    </main>
  );
}
