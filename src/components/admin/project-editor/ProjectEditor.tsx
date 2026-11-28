"use client";

import { useActionState, useState } from "react";
import { alertError, button, glass, muted } from "@/components/admin/styles";
import { saveProjectAction, type SaveState } from "@/lib/projects/actions";
import type { ProjectInput } from "@/lib/projects/schema";
import {
    BasicsSection,
    FactsSection,
    HeroSection,
    MobileShowcaseSection,
    NarrativeSection,
    ResponsiveSection,
} from "./sections";
import type { EditorUpdate } from "./types";

const initialState: SaveState = { errors: [] };

export function ProjectEditor({ id, initial }: { id?: number; initial: ProjectInput }) {
    const [draft, setDraft] = useState<ProjectInput>(initial);
    const [state, formAction, pending] = useActionState(saveProjectAction, initialState);

    const update: EditorUpdate = (key, value) =>
        setDraft((current) => ({ ...current, [key]: value }) as ProjectInput);

    return (
        <form action={formAction} className="grid gap-6">
            {id !== undefined && <input type="hidden" name="id" value={id} />}
            <input type="hidden" name="payload" value={JSON.stringify(draft)} />

            <div
                className={`${glass} sticky top-4 z-10 flex flex-wrap items-center justify-between gap-4 rounded-[24px] p-4`}
            >
                <p className={muted}>
                    {id !== undefined ? "Editing project" : "New project"}. Changes are saved when you press Save.
                </p>
                <button
                    type="submit"
                    disabled={pending}
                    className={button({ variant: "primary", size: "lg" })}
                >
                    {pending ? "Saving…" : "Save project"}
                </button>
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
        </form>
    );
}