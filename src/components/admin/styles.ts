/**
 * Shared Tailwind classes for the admin panel.
 * Colours and fonts come from the site: --page-background, --cyan, --violet,
 * --line, --muted-foreground, and the OMEGLE display font.
 */

export const DISPLAY_FONT = "[font-family:OMEGLE,Inter,Arial,sans-serif]";

export const shell = "min-h-screen bg-[var(--page-background)] text-white";

export const ambient =
  "pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_12%_0%,rgba(142,55,255,0.22),transparent_45%),radial-gradient(ellipse_at_90%_8%,rgba(0,216,255,0.12),transparent_40%)]";

export const glass =
  "relative border border-white/20 bg-[linear-gradient(135deg,rgba(255,255,255,0.105),rgba(255,255,255,0.045))] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_0_22px_rgba(255,255,255,0.035),0_0_28px_rgba(177,111,255,0.12)] backdrop-blur-md";

export const eyebrow =
  "inline-flex min-h-[34px] items-center rounded-full border border-white/20 bg-white/[0.07] px-[18px] text-xs font-semibold uppercase tracking-[0.08em] text-white/85 shadow-[inset_0_0_16px_rgba(255,255,255,0.04)]";

export const pageTitle = `${DISPLAY_FONT} mt-[18px] mb-2 text-[clamp(30px,4vw,44px)] font-normal leading-[1.1] tracking-[-0.01em]`;

export const muted = "text-[var(--muted-foreground)]";

export const brand = `${DISPLAY_FONT} bg-[linear-gradient(90deg,#ffffff_0%,var(--cyan)_60%,var(--violet)_100%)] bg-clip-text text-xl text-transparent`;

export const input =
  "min-h-12 w-full rounded-[14px] border border-white/20 bg-white/[0.06] px-4 text-white outline-none transition duration-200 placeholder:text-white/40 focus:border-[#00d8ff]/70 focus:shadow-[0_0_0_4px_rgba(0,216,255,0.12)]";

export const fieldLabel =
  "grid gap-2 text-[13px] font-medium text-[var(--muted-foreground)]";

export const alertError =
  "mt-5 rounded-[14px] border border-[rgba(255,90,130,0.45)] bg-[rgba(255,90,130,0.12)] px-4 py-3 text-sm text-[#ffd3de]";

export const slugPill =
  "inline-flex rounded-full border border-white/20 bg-[rgba(0,216,255,0.06)] px-3 py-1 font-mono text-xs text-[var(--cyan)]";

export function navLink(active: boolean): string {
  const base =
    "flex items-center rounded-2xl border px-4 py-3 text-[15px] font-semibold transition duration-200";

  return active
    ? `${base} border-[#00d8ff]/40 bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_0_18px_rgba(194,122,255,0.18)]`
    : `${base} border-transparent text-white/70 hover:bg-white/[0.06] hover:text-white`;
}

type ButtonOptions = {
  variant?: "primary" | "secondary" | "danger";
  size?: "lg" | "md" | "sm";
};

const buttonBase =
  "inline-flex cursor-pointer items-center justify-center rounded-full font-semibold text-white transition duration-200 hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0";

const buttonVariants = {
  primary:
    "border border-white/70 !bg-[#f6f2f8] !text-[#210b35] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_26px_rgba(6,0,15,0.26)] hover:border-[#00d8ff]/70 hover:!bg-white hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_16px_32px_rgba(6,0,15,0.3),0_0_22px_rgba(0,216,255,0.2)]",
  secondary:
    "border border-white/25 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_0_18px_rgba(194,122,255,0.12)] hover:border-[#00d8ff]/60 hover:bg-white/15",
  danger:
    "border border-[rgba(255,90,130,0.45)] bg-[rgba(255,90,130,0.14)] hover:bg-[rgba(255,90,130,0.24)]",
};

const buttonSizes = {
  lg: "min-h-12 px-6 text-[15px]",
  md: "min-h-[42px] px-5 text-sm",
  sm: "min-h-[34px] px-3.5 text-[13px]",
};

export function button({
  variant = "secondary",
  size = "md",
}: ButtonOptions = {}): string {
  return `${buttonBase} ${buttonVariants[variant]} ${buttonSizes[size]}`;
}
