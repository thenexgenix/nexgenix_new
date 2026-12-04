"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { button, glass, muted } from "./styles";

type PendingNavigation =
  | { kind: "link"; href: string }
  | { kind: "history"; href: string };

export function UnsavedChangesGuard({
  isDirty,
  onSave,
  backHref,
  children,
}: {
  isDirty: boolean;
  onSave: () => void;
  backHref: string;
  children: ReactNode;
}) {
  const bypassRef = useRef(false);
  const historyMarkerRef = useRef(false);
  const [pendingNavigation, setPendingNavigation] = useState<PendingNavigation | null>(null);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!isDirty || bypassRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    if (!isDirty || historyMarkerRef.current) return;

    history.pushState({ ...history.state, __nxUnsavedChanges: true }, "", window.location.href);
    historyMarkerRef.current = true;

    const handlePopState = () => {
      if (bypassRef.current) return;

      history.pushState({ ...history.state, __nxUnsavedChanges: true }, "", window.location.href);
      setPendingNavigation({ kind: "history", href: backHref });
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [backHref, isDirty]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!isDirty || bypassRef.current || event.defaultPrevented) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target instanceof Element ? event.target.closest("a") : null;
      if (!target || target.target === "_blank" || target.hasAttribute("download")) return;

      const href = target.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin || url.href === window.location.href) return;

      event.preventDefault();
      event.stopPropagation();
      setPendingNavigation({
        kind: "link",
        href: `${url.pathname}${url.search}${url.hash}`,
      });
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [isDirty]);

  const discardChanges = () => {
    const navigation = pendingNavigation;
    if (!navigation) return;

    bypassRef.current = true;
    setPendingNavigation(null);

    // A full navigation clears Next's client router cache and guarantees that
    // the editor is rebuilt from the saved database record.
    window.location.assign(navigation.href);
  };

  const saveChanges = () => {
    setPendingNavigation(null);
    onSave();
  };

  return (
    <>
      {children}

      {pendingNavigation && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/65 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="unsaved-changes-title"
            className={`${glass} w-[min(480px,100%)] rounded-[28px] p-7 shadow-[0_0_50px_rgba(142,55,255,0.35)]`}
          >
            <h2 id="unsaved-changes-title" className="text-xl font-semibold text-white">
              You have unsaved changes
            </h2>
            <p className={`${muted} mt-3 text-sm leading-relaxed`}>
              Would you like to save your changes before leaving this editor?
            </p>
            <div className="mt-7 flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setPendingNavigation(null)} className={button()}>
                Keep editing
              </button>
              <button type="button" onClick={discardChanges} className={button({ variant: "danger" })}>
                Discard changes
              </button>
              <button type="button" onClick={saveChanges} className={button({ variant: "primary" })}>
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

