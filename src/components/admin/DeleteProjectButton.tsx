"use client";

import { useRef, useState } from "react";
import { deleteProjectAction } from "@/lib/projects/actions";
import { button, input } from "./styles";

/** The phrase the admin must type before Delete is enabled. */
const CONFIRM_PHRASE = "delete this project";

export function DeleteProjectButton({
  id,
  title,
  size = "md",
}: {
  id: number;
  title: string;
  size?: "sm" | "md";
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [typed, setTyped] = useState("");
  const confirmed = typed.trim().toLowerCase() === CONFIRM_PHRASE;

  const open = () => {
    setTyped("");
    dialogRef.current?.showModal();
  };

  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={open}
        className={button({ variant: "danger", size })}
      >
        Delete
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="delete-project-title"
        className="m-auto w-[min(460px,calc(100%-32px))] rounded-[28px] border border-white/20 bg-[#24152e] p-7 text-center text-white shadow-[0_0_40px_rgba(142,55,255,0.35)] backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <form action={deleteProjectAction} className="grid gap-5">
          <input type="hidden" name="id" value={id} />

          <div className="grid gap-2">
            <h2 id="delete-project-title" className="text-xl font-semibold">
              Delete this project?
            </h2>
            <p className="text-sm text-white/70">
              Do you want to delete “{title}”? It will be removed from the
              database and the website. This can&apos;t be undone.
            </p>
          </div>

          <label className="grid gap-2 text-[13px] font-medium text-white/70">
            <span className="whitespace-nowrap">
              Type <strong className="text-red-500">delete this project</strong>{" "}
              to confirm
            </span>
            <input
              className={`${input} text-center`}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              autoComplete="off"
            />
          </label>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={close} className={button()}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={!confirmed}
              className={button({ variant: "danger" })}
            >
              Delete
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
