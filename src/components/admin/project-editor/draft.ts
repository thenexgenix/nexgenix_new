import { FIXED_COPY } from "@/lib/projects/fixed-copy";
import type { ProjectInput } from "@/lib/projects/schema";

export const blankImage = () => ({ src: null as string | null, alt: "" });

export const blankFact = () => ({ emoji: "", label: "", value: "" });

export const defaultResponsive = () => ({
    title: FIXED_COPY.responsive.title,
    subtitle: FIXED_COPY.responsive.subtitle,
    image: blankImage(),
});

export const defaultMobileShowcase = () => ({
    title: "",
    image: blankImage(),
    width: 390,
    height: 844,
});

export function blankProject(): ProjectInput {
    return {
        slug: "",
        seo: { title: "", description: "" },
        hero: {
            badge: "",
            title: "",
            subtitle: "",
            description: "",
            image: blankImage(),
        },
        challenge: { ...FIXED_COPY.challenge, paragraphs: [""] },
        solution: { ...FIXED_COPY.solution, paragraphs: [""] },
    };
}