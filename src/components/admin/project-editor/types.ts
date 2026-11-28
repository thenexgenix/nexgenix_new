import type { ProjectInput } from "@/lib/projects/schema";

export type EditorUpdate = <K extends keyof ProjectInput>(
    key: K,
    value: ProjectInput[K],
) => void;

export interface SectionProps {
    draft: ProjectInput;
    update: EditorUpdate;
}