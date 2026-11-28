import type { Metadata } from "next";
import { Suspense } from "react";
import WorkPage from "@/components/work/WorkPage";

export const metadata: Metadata = {
  title: "Our Projects",
  description: "Explore the portfolio of projects delivered by NexGenix.",
};

type WorkSearchParams = {
  page?: string | string[];
  q?: string | string[];
  category?: string | string[];
};

type WorkRouteProps = {
  /** Next.js 16 exposes route search params as a Promise. */
  searchParams: Promise<WorkSearchParams>;
};

/** Search params can arrive more than once, so read the first value only. */
function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

/**
 * `searchParams` is request-time data. Cache Components therefore requires the
 * component that awaits it to sit behind a Suspense boundary so the rest of
 * the route can still be prerendered.
 */
async function WorkRouteContent({ searchParams }: WorkRouteProps) {
  const params = await searchParams;
  const requestedPage = Number.parseInt(firstValue(params.page) || "1", 10);

  return (
    <WorkPage
      page={Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1}
      search={firstValue(params.q)}
      category={firstValue(params.category)}
    />
  );
}

/** Pass the promise straight through and unwrap it inside the boundary. */
export default function WorkRoute({ searchParams }: WorkRouteProps) {
  return (
    <Suspense
      fallback={
        <div className="work-route-fallback" role="status">
          Loading projects…
        </div>
      }
    >
      <WorkRouteContent searchParams={searchParams} />
    </Suspense>
  );
}
