import type { ProjectInput } from "./schema";

/**
 * Headings, emojis and subtitles that are identical on every project page.
 * The editor doesn't show these fields. They're written on every save.
 */
export const FIXED_COPY = {
    challenge: { emoji: "🎯", title: "The Challenge" },
    solution: { emoji: "✨", title: "The Solution" },
    responsive: {
        title: "Responsive Design",
        subtitle: "Seamlessly adapted for desktop, tablet, and mobile devices",
    },
    platforms: {
        title: "Multi-Platform Presentation",
        subtitle: "Optimized for seamless viewing across all devices",
    },
    process: { title: "Our Work Process" },
    journey: { badge: "The Journey", title: "The Story Behind" },
    collaboration: { title: "Our Collaborative Journey" },
    designSystem: { title: "Design System" },
    impact: { title: "Project Impact" },
    takeaways: { title: "Key Takeaways" },
} as const;

/** Overwrites the fixed fields. Optional sections stay optional. */
export function applyFixedCopy(project: ProjectInput): ProjectInput {
    return {
        ...project,
        challenge: { ...project.challenge, ...FIXED_COPY.challenge },
        solution: { ...project.solution, ...FIXED_COPY.solution },
        responsive: project.responsive && { ...project.responsive, ...FIXED_COPY.responsive },
        platforms: project.platforms && { ...project.platforms, ...FIXED_COPY.platforms },
        process: project.process && { ...project.process, ...FIXED_COPY.process },
        journey: project.journey && { ...project.journey, ...FIXED_COPY.journey },
        collaboration: project.collaboration && {
            ...project.collaboration,
            ...FIXED_COPY.collaboration,
        },
        designSystem: project.designSystem && {
            ...project.designSystem,
            ...FIXED_COPY.designSystem,
        },
        impact: project.impact && { ...project.impact, ...FIXED_COPY.impact },
        takeaways: project.takeaways && { ...project.takeaways, ...FIXED_COPY.takeaways },
    };
}