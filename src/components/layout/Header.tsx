"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import "./Header.css";

const navigationItems = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Our Projects", href: "/work" },
  { label: "Our Events", href: "/events" },
  { label: "About Us", href: "/about" },
];

const applyLinkClassName = "apply-btn";

function isActive(pathname: string | null, href: string): boolean {
  if (pathname === null) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Reads the current URL. It sits inside Suspense so the page can be prerendered.
 * Until the URL is known, the links render without the active highlight.
 */
function CurrentPath({
  children,
}: {
  children: (pathname: string | null) => ReactNode;
}) {
  const pathname = usePathname();
  return <>{children(pathname)}</>;
}

function DesktopNav({ pathname }: { pathname: string | null }) {
  return (
    <nav className="flex h-14 w-[593px] items-center gap-6 px-4">
      {navigationItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="desktop-nav-link px-1 pb-px text-[19px] font-normal leading-6 text-white"
        >
          <span
            className={`desktop-nav-link__text${
              isActive(pathname, item.href)
                ? " desktop-nav-link__text--active"
                : ""
            }`}
          >
            {item.label}
          </span>
        </Link>
      ))}
    </nav>
  );
}

function MobileNav({
  pathname,
  onNavigate,
}: {
  pathname: string | null;
  onNavigate: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      {navigationItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          className={`rounded-xl px-4 py-3 text-white ${
            isActive(pathname, item.href)
              ? "bg-white/10"
              : "hover:bg-white/5 hover:text-fuchsia-200"
          }`}
        >
          {item.label}
        </Link>
      ))}

      <Link href="/apply" onClick={onNavigate} className={applyLinkClassName}>
        <span className="apply-btn__text">Apply for NexIntern</span>
      </Link>
    </div>
  );
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
    <header className="site-header fixed left-0 right-0 top-4 z-50 w-full px-4 sm:px-6">
      <div className="mx-auto flex h-24 max-w-[1248px] items-center rounded-[60px] border border-white/30 bg-white/10 px-8 shadow-[0_0_24px_rgba(255,255,255,0.08)] backdrop-blur-xl">
        <Link
          href="/"
          aria-label="NexGenix home"
          onClick={closeMenu}
          className="flex h-24 w-[122px] shrink-0 items-center"
        >
          <Image
            src="/assets/nexgenix-logo.svg"
            alt="NexGenix"
            width={244}
            height={192}
            priority
            unoptimized
            className="h-24 w-[122px] object-contain"
          />
        </Link>

        <div className="ml-auto hidden items-center gap-[54px] lg:flex">
          <Suspense fallback={<DesktopNav pathname={null} />}>
            <CurrentPath>
              {(pathname) => <DesktopNav pathname={pathname} />}
            </CurrentPath>
          </Suspense>

          <Link href="/apply" className={applyLinkClassName}>
            <span className="apply-btn__text">Apply for NexIntern</span>
          </Link>
        </div>

        <button
          type="button"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((current) => !current)}
          className="ml-auto flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 lg:hidden"
        >
          <span className="h-0.5 w-5 bg-white" />
          <span className="h-0.5 w-5 bg-white" />
          <span className="h-0.5 w-5 bg-white" />
        </button>
      </div>

      {menuOpen && (
        <nav className="mx-4 mt-3 rounded-3xl border border-white/20 bg-[#24152e]/95 p-5 shadow-xl backdrop-blur-xl sm:mx-6 lg:hidden">
          <Suspense
            fallback={<MobileNav pathname={null} onNavigate={closeMenu} />}
          >
            <CurrentPath>
              {(pathname) => (
                <MobileNav pathname={pathname} onNavigate={closeMenu} />
              )}
            </CurrentPath>
          </Suspense>
        </nav>
      )}
    </header>
    <button
      type="button"
      className="back-to-top"
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Back to top"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
    </>
  );
}
