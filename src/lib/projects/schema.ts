import { z } from "zod";
import type { IconName } from "@/components/projects/ui/Icons";

export const ICON_NAMES = [
    "lightbulb", "target", "palette", "rocket", "heart", "star", "trending-up",
    "smartphone", "monitor", "tablet", "quote", "check-circle", "brain", "users",
    "briefcase", "search", "mail", "phone", "map-pin", "send", "chevron-down",
] as const;

// Compile-time check: if Icons.tsx gains a name missing from the list above,
// this line fails to compile, so the list can't silently fall behind.
type MissingIcon = Exclude<IconName, (typeof ICON_NAMES)[number]>;
const iconListIsComplete: [MissingIcon] extends [never] ? true : never = true;
void iconListIsComplete;

const icon = z.enum(ICON_NAMES);
const image = z.object({ src: z.string().nullable(), alt: z.string() });
const sectionIntro = { title: z.string(), subtitle: z.string() };
const narrative = z.object({
    emoji: z.string(),
    title: z.string(),
    paragraphs: z.array(z.string()),
});

const platformItem = z.object({
    variant: z.enum(["mobile", "desktop", "tablet"]),
    icon,
    title: z.string(),
    description: z.string(),
    bullets: z.array(z.string()),
    image,
});

export const projectSchema = z.object({
    slug: z
        .string()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only"),
    seo: z.object({ title: z.string(), description: z.string() }),
    hero: z.object({
        badge: z.string(),
        title: z.string(),
        subtitle: z.string(),
        description: z.string(),
        image,
    }),
    meta: z
        .array(z.object({ emoji: z.string(), label: z.string(), value: z.string() }))
        .optional(),
    challenge: narrative,
    solution: narrative,
    responsive: z.object({ ...sectionIntro, image }).optional(),
    mobileShowcase: z
        .object({
            title: z.string(),
            image,
            width: z.number().positive(),
            height: z.number().positive(),
        })
        .optional(),
    designSystem: z
        .object({
            ...sectionIntro,
            colors: z.array(z.object({ hex: z.string(), name: z.string() })),
            typography: z.object({
                sample: z.string(),
                family: z.string(),
                description: z.string(),
            }),
            features: z.array(z.string()),
        })
        .optional(),
    platforms: z
        .object({ ...sectionIntro, items: z.array(platformItem) })
        .optional(),
    process: z
        .object({
            ...sectionIntro,
            steps: z.array(
                z.object({
                    icon,
                    title: z.string(),
                    description: z.string(),
                    tasks: z.array(z.string()),
                }),
            ),
        })
        .optional(),
    journey: z
        .object({
            title: z.string(),
            subtitle: z.string(),
            badge: z.string(),
            highlight: z.string(),
            milestones: z.array(
                z.object({
                    title: z.string(),
                    year: z.string(),
                    description: z.string(),
                    highlights: z.array(z.string()),
                }),
            ),
        })
        .optional(),
    collaboration: z
        .object({
            title: z.string(),
            description: z.string(),
            stats: z.array(z.object({ icon, value: z.string(), label: z.string() })),
        })
        .optional(),
    impact: z
        .object({
            ...sectionIntro,
            stats: z.array(
                z.object({
                    value: z.string(),
                    label: z.string(),
                    tone: z.enum(["green", "blue", "pink"]),
                }),
            ),
        })
        .optional(),
    testimonial: z
        .object({
            quote: z.string(),
            rating: z.number().int().min(0).max(5),
            author: z.string(),
            role: z.string(),
            initial: z.string(),
        })
        .optional(),
    takeaways: z
        .object({
            ...sectionIntro,
            items: z.array(
                z.object({ icon, title: z.string(), description: z.string() }),
            ),
        })
        .optional(),
});

export type ProjectInput = z.infer<typeof projectSchema>;