import { getProjectBySlug } from "@/components/projects/data";

/** Category chips shown above the project grid. */
export const WORK_CATEGORIES = ["All", "Design", "Marketing", "Development", "Content"] as const;

export type WorkCategory = (typeof WORK_CATEGORIES)[number];
export type WorkFilter = Exclude<WorkCategory, "All">;

/** Everything one work card needs to render and to link to its detail page. */
export interface WorkProjectCard {
    /** Must match a slug registered in `components/projects/data/index.ts`. */
    slug: string;
    title: string;
    description: string;
    category: WorkFilter;
    tags: string[];
    /** Reused from the existing project data so no new assets are required. */
    image: string | null;
    imageAlt: string;
}

type WorkCardCopy = Omit<WorkProjectCard, "image" | "imageAlt">;

/**
 * Card copy follows the supplied 1440px work-page design. Each card is paired
 * with the closest registered project page so every card has a real destination.
 * The first twelve entries are the cards visible on page one of the design.
 */
const CARD_COPY: WorkCardCopy[] = [
    {
        slug: "ainbondu",
        title: "AinBondu",
        description:
            "A legal right app that connect the lawyer with client with smooth interaction,",
        category: "Design",
        tags: ["UI/UX", "Web Design", "Responsive"],
    },
    {
        slug: "itbi-innovation-summit",
        title: "Social Media Campaign",
        description:
            "Viral marketing campaign that increased brand awareness by 300% across multiple social platforms.",
        category: "Marketing",
        tags: ["Social Media", "Brand Strategy"],
    },
    {
        slug: "academia-dashboard",
        title: "AI-Powered Analytics Dashboard",
        description:
            "Real-time analytics dashboard with machine learning capabilities for predictive insights.",
        category: "Development",
        tags: ["Analytics", "React", "TypeScript", "AI/ML"],
    },
    {
        slug: "aspire-internship-program",
        title: "SEO Content Strategy",
        description:
            "Comprehensive content strategy that improved organic traffic by 450% in 6 months.",
        category: "Content",
        tags: ["SEO", "Content", "Copywriting", "Strategy"],
    },
    {
        slug: "investmate",
        title: "Mobile Banking App",
        description:
            "Intuitive mobile banking application with advanced security features and seamless user experience.",
        category: "Development",
        tags: ["Fintech", "Mobile", "UI/UX"],
    },
    {
        slug: "fashionate",
        title: "Brand Identity System",
        description:
            "Complete brand identity redesign including logo, color palette, and brand guidelines.",
        category: "Design",
        tags: ["Branding", "Logo Design", "Guidelines"],
    },
    {
        slug: "nex-mail",
        title: "Email Marketing Automation",
        description:
            "Automated email marketing system that increased conversion rates by 250%.",
        category: "Marketing",
        tags: ["Email", "Automation", "CRM"],
    },
    {
        slug: "tripnest",
        title: "Cloud Infrastructure Migration",
        description:
            "Complete migration to cloud infrastructure with 99.99% uptime and 40% cost reduction.",
        category: "Development",
        tags: ["AWS", "DevOps", "Cloud"],
    },
    {
        slug: "e-learning-mobile-app",
        title: "Technical Documentation Portal",
        description:
            "Comprehensive technical documentation platform for developers with interactive examples",
        category: "Content",
        tags: ["Documentation", "Technical Writing", "API"],
    },
    {
        slug: "speakup",
        title: "Influencer Partnership Campaign",
        description:
            "Strategic influencer partnerships that generated 5M impressions and 50K conversions",
        category: "Marketing",
        tags: ["Influencer", "Partnership", "Growth"],
    },
    {
        slug: "planto",
        title: "Progressive Web App",
        description: "Offline-first progressive web application with native app-like experience.",
        category: "Development",
        tags: ["PWA", "React", "Service Worker"],
    },
    {
        slug: "ai-chef-mate",
        title: "Design System Framework",
        description:
            "Scalable design system with reusable components and comprehensive documentation.",
        category: "Design",
        tags: ["Design System", "Components", "Figma"],
    },
    {
        slug: "edunity",
        title: "EDUNITY",
        description: "An online learning platform to discover, enroll and grow with quality courses.",
        category: "Design",
        tags: ["Education", "UI/UX", "Responsive"],
    },
    {
        slug: "foody",
        title: "Foody",
        description: "Fast food delivery experience with a simple ordering flow and live tracking.",
        category: "Development",
        tags: ["Food", "Mobile", "Delivery"],
    },
    {
        slug: "freshly",
        title: "Freshly",
        description: "Fresh grocery delivery platform built around speed, clarity and trusted quality.",
        category: "Design",
        tags: ["Grocery", "E-commerce", "Branding"],
    },
    {
        slug: "nex-bazar",
        title: "NEX BAZAR",
        description: "Organic marketplace that makes healthy everyday shopping straightforward.",
        category: "Development",
        tags: ["Marketplace", "Web App", "Organic"],
    },
    {
        slug: "nex-chef",
        title: "NEX CHEF",
        description: "Interactive cooking platform that helps home cooks learn with confidence.",
        category: "Content",
        tags: ["Cooking", "Content", "Mobile"],
    },
    {
        slug: "nex-home",
        title: "NEX HOME",
        description: "Home service platform connecting customers with trusted repair professionals.",
        category: "Development",
        tags: ["Services", "Web App", "Booking"],
    },
    {
        slug: "nex-tutor",
        title: "NEX TUTOR",
        description: "Course discovery experience that helps learners find the right next step.",
        category: "Content",
        tags: ["Education", "Courses", "Search"],
    },
    {
        slug: "nexcare",
        title: "NEXCARE",
        description: "Healthcare website that makes medical services easier to find and access.",
        category: "Design",
        tags: ["Healthcare", "UI/UX", "Mobile"],
    },
    {
        slug: "propertia",
        title: "PROPERTIA",
        description: "Real estate discovery platform for exploring and choosing ideal properties.",
        category: "Development",
        tags: ["Real Estate", "Web App", "Maps"],
    },
    {
        slug: "sonexa-ai",
        title: "SONEXA AI",
        description: "Mobile app that turns written text into natural, human-like voice output.",
        category: "Development",
        tags: ["AI", "Voice", "Mobile"],
    },
];

/**
 * Attach each card to the thumbnail already used by its project detail page.
 * Keeping this derived avoids duplicating asset paths or editing existing data files.
 */
export const WORK_PROJECTS: WorkProjectCard[] = CARD_COPY.map((card) => {
    const project = getProjectBySlug(card.slug);

    return {
        ...card,
        image: project?.hero.image.src ?? null,
        imageAlt: project?.hero.image.alt ?? `${card.title} project preview`,
    };
});
