import Image from "next/image";
import Link from "next/link";
import { HomeFooter } from "@/components/home/HomeSections";
import { WORK_CATEGORIES, WORK_PROJECTS, type WorkCategory } from "./data";
import "./WorkPage.css";

/** The design shows twelve cards per page. */
const PROJECTS_PER_PAGE = 12;

interface WorkPageProps {
    /** One-based page number supplied by the route's `?page=` query. */
    page: number;
    /** Search text supplied by the route's `?q=` query. */
    search: string;
    /** Active category supplied by the route's `?category=` query. */
    category: string;
}

/** Builds a work URL that keeps the current search and category while changing page. */
function buildWorkHref(page: number, search: string, category: WorkCategory): string {
    const params = new URLSearchParams();

    if (search.trim()) params.set("q", search.trim());
    if (category !== "All") params.set("category", category);
    if (page > 1) params.set("page", String(page));

    const query = params.toString();
    return query ? `/work?${query}` : "/work";
}

/** Accepts URL values case-insensitively and falls back to the "All" chip. */
function normalizeCategory(value: string): WorkCategory {
    return (
        WORK_CATEGORIES.find((item) => item.toLowerCase() === value.trim().toLowerCase()) ?? "All"
    );
}

/** Simple magnifying-glass icon for the search field. */
function SearchIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 4.5 4.5" />
        </svg>
    );
}

/**
 * Work listing page built from the supplied 1440px design.
 * Search, category filters and pagination all use URL query parameters so the
 * page stays linkable and the cards remain ordinary Next.js links.
 */
export default function WorkPage({ page, search, category }: WorkPageProps) {
    const activeCategory = normalizeCategory(category);
    const query = search.trim().toLowerCase();

    const filteredProjects = WORK_PROJECTS.filter((project) => {
        const matchesCategory =
            activeCategory === "All" || project.category === activeCategory;
        const searchableText = [
            project.title,
            project.description,
            project.category,
            ...project.tags,
        ]
            .join(" ")
            .toLowerCase();

        return matchesCategory && (!query || searchableText.includes(query));
    });

    const totalPages = Math.max(
        1,
        Math.ceil(filteredProjects.length / PROJECTS_PER_PAGE),
    );
    const currentPage = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);
    const startIndex = (currentPage - 1) * PROJECTS_PER_PAGE;
    const visibleProjects = filteredProjects.slice(
        startIndex,
        startIndex + PROJECTS_PER_PAGE,
    );

    return (
        <main className="work-page">
            {/* ---------- Hero, search and category filters ---------- */}
            <section className="work-hero" aria-labelledby="work-page-title">
                <div className="work-shell">
                    <h1 id="work-page-title">Our Projects</h1>
                    <p>
                        Explore our diverse portfolio of innovative projects across multiple
                        domains
                    </p>

                    <form className="work-search" action="/work" method="get">
                        <label className="work-visually-hidden" htmlFor="work-search-input">
                            Search projects
                        </label>
                        <SearchIcon />
                        <input
                            id="work-search-input"
                            name="q"
                            type="search"
                            defaultValue={search}
                            placeholder="Search projects.."
                            autoComplete="off"
                        />
                        {activeCategory !== "All" && (
                            <input type="hidden" name="category" value={activeCategory} />
                        )}
                        <button type="submit" aria-label="Submit project search">
                            <span aria-hidden="true">→</span>
                        </button>
                    </form>

                    <nav className="work-filters" aria-label="Filter projects by category">
                        {WORK_CATEGORIES.map((item) => (
                            <Link
                                key={item}
                                href={buildWorkHref(1, search, item)}
                                className={`work-filter${
                                    item === activeCategory ? " work-filter--active" : ""
                                }`}
                                aria-current={item === activeCategory ? "page" : undefined}
                            >
                                {item}
                            </Link>
                        ))}
                    </nav>
                </div>
            </section>

            {/* ---------- Twelve project cards, each linking to its detail page ---------- */}
            <section className="work-shell" aria-label="Project results">
                {visibleProjects.length > 0 ? (
                    <div className="work-grid">
                        {visibleProjects.map((project) => (
                            <Link
                                key={project.slug}
                                href={`/work/${project.slug}`}
                                className="work-card"
                                aria-label={`View ${project.title} project details`}
                            >
                                <div className="work-card__media">
                                    {project.image ? (
                                        <Image
                                            src={project.image}
                                            alt={project.imageAlt}
                                            fill
                                            sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 424px"
                                            unoptimized
                                        />
                                    ) : (
                                        <span className="work-card__media-placeholder">
                                            {project.title}
                                        </span>
                                    )}
                                </div>

                                <span className="work-card__category">{project.category}</span>
                                <h2 className="work-card__title">{project.title}</h2>
                                <p className="work-card__description">{project.description}</p>

                                <div className="work-card__tags">
                                    {project.tags.map((tag) => (
                                        <span key={tag} className="work-card__tag">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <p className="work-empty">
                        No projects match your search. Try a different keyword or category.
                    </p>
                )}

                {/* ---------- Result count and URL-based pagination ---------- */}
                <div className="work-pagination-row">
                    <p className="work-result-count">Showing {visibleProjects.length} projects</p>

                    <nav className="work-pagination" aria-label="Project pages">
                        {currentPage > 1 ? (
                            <Link
                                href={buildWorkHref(currentPage - 1, search, activeCategory)}
                                className="work-page-link"
                            >
                                <span aria-hidden="true">‹</span> Previous
                            </Link>
                        ) : (
                            <span className="work-page-link work-page-link--disabled">
                                <span aria-hidden="true">‹</span> Previous
                            </span>
                        )}

                        {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                            (pageNumber) => (
                                <Link
                                    key={pageNumber}
                                    href={buildWorkHref(pageNumber, search, activeCategory)}
                                    className={`work-page-link${
                                        pageNumber === currentPage ? " work-page-link--active" : ""
                                    }`}
                                    aria-current={
                                        pageNumber === currentPage ? "page" : undefined
                                    }
                                >
                                    {pageNumber}
                                </Link>
                            ),
                        )}

                        {currentPage < totalPages ? (
                            <Link
                                href={buildWorkHref(currentPage + 1, search, activeCategory)}
                                className="work-page-link"
                            >
                                Next <span aria-hidden="true">›</span>
                            </Link>
                        ) : (
                            <span className="work-page-link work-page-link--disabled">
                                Next <span aria-hidden="true">›</span>
                            </span>
                        )}
                    </nav>
                </div>
            </section>

            {/* ---------- End-of-page consultation banner ---------- */}
            <section className="work-cta" aria-labelledby="work-cta-title">
                <div className="work-shell work-cta__inner">
                    <div className="work-cta__copy">
                        <h2 id="work-cta-title">
                            Grow Your
                            <br />
                            Brand Fast with
                            <br />
                            Our Digital
                            <br />
                            Marketing
                            <br />
                            Expertise
                        </h2>
                        <p>Ready to speak with a marketing expert? Give us a ring</p>
                    </div>

                    <div className="work-cta__actions">
                        <div className="work-cta__phone">
                            <span>Call us now</span>
                            <a href="tel:+8801897015708">+8801897-015708</a>
                        </div>
                        <Link href="/contact" className="work-cta__button">
                            Get Free Consultation <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                </div>
            </section>

            <HomeFooter />
        </main>
    );
}
