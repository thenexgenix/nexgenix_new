"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useRef } from "react";
import { alertError, button, glass, muted } from "@/components/admin/styles";
import { saveProjectAction, type SaveState } from "@/lib/projects/actions";
import type { ProjectInput } from "@/lib/projects/schema";
import {
  CollaborationEditor,
  DesignSystemEditor,
  ImpactEditor,
  JourneyEditor,
  PlatformsEditor,
  ProcessEditor,
  TakeawaysEditor,
  TestimonialEditor,
} from "./details-sections";
import {
  BasicsSection,
  FactsSection,
  HeroSection,
  ListingSection,
  MobileShowcaseSection,
  NarrativeSection,
  ResponsiveSection,
} from "./sections";
import type { EditorUpdate } from "./types";
import { UnsavedChangesGuard } from "@/components/admin/UnsavedChangesGuard";

const initialState: SaveState = { errors: [] };

export function ProjectEditor({
  id,
  initial,
}: {
  id?: number;
  initial: ProjectInput;
}) {
  const [draft, setDraft] = useState<ProjectInput>(initial);
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(
    saveProjectAction,
    initialState,
  );

  const update: EditorUpdate = (key, value) =>
    setDraft((current) => ({ ...current, [key]: value }) as ProjectInput);
  const isDirty = JSON.stringify(draft) !== JSON.stringify(initial);

  return (
    <UnsavedChangesGuard isDirty={isDirty} onSave={() => formRef.current?.requestSubmit()} backHref="/admin/projects">
      <form ref={formRef} action={formAction} className="grid gap-6">
      {id !== undefined && <input type="hidden" name="id" value={id} />}
      <input type="hidden" name="payload" value={JSON.stringify(draft)} />

      <div
        className={`${glass} sticky top-4 z-10 flex flex-wrap items-center justify-between gap-4 rounded-[24px] p-4`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <p className={muted}>
            {id !== undefined ? "Editing project" : "New project"}. Changes are
            saved when you press Save.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/projects" className={button({ variant: "danger" })}>
            Cancel
          </Link>
          <button
            type="submit"
            disabled={pending}
            className={button({ variant: "primary", size: "lg" })}
          >
            {pending ? "Saving…" : "Save project"}
          </button>
        </div>
      </div>

      {state.errors.length > 0 && (
        <div className={alertError} role="alert">
          <p className="font-semibold">Please fix these before saving:</p>
          <ul className="mt-2 list-disc pl-5">
            {state.errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      <BasicsSection draft={draft} update={update} />
      <ListingSection draft={draft} update={update} />
      <HeroSection draft={draft} update={update} />
      <FactsSection draft={draft} update={update} />
      <NarrativeSection
        draft={draft}
        update={update}
        field="challenge"
        sectionTitle="Challenge"
        sectionDescription="The problem the project set out to solve."
      />
      <NarrativeSection
        draft={draft}
        update={update}
        field="solution"
        sectionTitle="Solution"
        sectionDescription="How the project solved it."
      />
      <ResponsiveSection draft={draft} update={update} />
      <MobileShowcaseSection draft={draft} update={update} />
      <DesignSystemEditor draft={draft} update={update} />
      <PlatformsEditor draft={draft} update={update} />
      <ProcessEditor draft={draft} update={update} />
      <JourneyEditor draft={draft} update={update} />
      <CollaborationEditor draft={draft} update={update} />
      <ImpactEditor draft={draft} update={update} />
      <TestimonialEditor draft={draft} update={update} />
      <TakeawaysEditor draft={draft} update={update} />
      </form>
    </UnsavedChangesGuard>
  );
}
