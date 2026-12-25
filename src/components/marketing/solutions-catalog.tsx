"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProjectStatusBadge } from "@/components/ui/status-badge";
import { Select } from "@/components/ui/select";
import { PROJECT_STATUSES, type ProjectStatus, type SolutionEntry } from "@/features/projects/types";

interface SolutionsCatalogProps {
  items: SolutionEntry[];
}

export function SolutionsCatalog({ items }: SolutionsCatalogProps) {
  const [statusFilter, setStatusFilter] = React.useState<ProjectStatus | "all">("all");
  const [categoryFilter, setCategoryFilter] = React.useState<string>("all");
  const [query, setQuery] = React.useState("");

  const categories = React.useMemo(
    () => Array.from(new Set(items.map((item) => item.problemCategory))).sort(),
    [items],
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (categoryFilter !== "all" && item.problemCategory !== categoryFilter) return false;
      if (q.length > 0) {
        const haystack = `${item.title} ${item.shortProblem} ${item.intendedContext} ${item.problemCategory} ${item.solutionType}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [items, statusFilter, categoryFilter, query]);

  const hasFilters = statusFilter !== "all" || categoryFilter !== "all" || query.trim() !== "";

  return (
    <div>
      <div className="grid gap-4 border-b border-border pb-8 sm:grid-cols-2 lg:grid-cols-12">
        <div className="sm:col-span-2 lg:col-span-5">
          <label htmlFor="solutions-search" className="block text-xs font-medium text-muted-foreground">
            Search library
          </label>
          <input
            id="solutions-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by problem, workflow, or sector context…"
            className="mt-1.5 flex h-11 w-full rounded-[6px] border border-input bg-surface px-3.5 text-sm text-foreground placeholder:text-muted-foreground/75 focus-visible:border-burgundy focus-visible:outline-2 focus-visible:outline-burgundy/25"
          />
        </div>
        <div className="lg:col-span-3">
          <label htmlFor="solutions-category" className="block text-xs font-medium text-muted-foreground">
            Problem area
          </label>
          <Select
            id="solutions-category"
            className="mt-1.5"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="all">All problem areas</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
        </div>
        <div className="lg:col-span-3">
          <label htmlFor="solutions-status" className="block text-xs font-medium text-muted-foreground">
            Implementation status
          </label>
          <Select
            id="solutions-status"
            className="mt-1.5"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as ProjectStatus | "all")}
          >
            <option value="all">All statuses</option>
            {PROJECT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex items-end lg:col-span-1">
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategoryFilter("all");
                setStatusFilter("all");
              }}
              className="h-11 w-full rounded-[6px] border border-border-strong px-3 text-xs font-medium text-burgundy hover:bg-surface-muted"
            >
              Reset
            </button>
          ) : null}
        </div>
      </div>

      <p className="mt-5 text-xs text-muted-foreground" aria-live="polite">
        Showing {filtered.length} of {items.length} entries. Concepts and prototypes are clearly
        marked and do not represent deployed client systems.
      </p>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-[6px] border border-border bg-surface p-10 text-center">
          <p className="font-serif text-2xl text-burgundy">No matching entries found.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Try clearing a filter, or describe your specific workflow directly in the Business
            Assessment.
          </p>
        </div>
      ) : (
        <div className="mt-6 divide-y divide-border border-t border-b border-border">
          {filtered.map((item) => (
            <article key={item.slug} className="grid gap-6 py-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-3">
                {item.imageSrc ? (
                  <Link
                    href={`/solutions/${item.slug}`}
                    className="group relative block aspect-[16/10] w-full overflow-hidden rounded-[10px] bg-espresso"
                  >
                    <Image
                      src={item.imageSrc}
                      alt={item.imageAlt ?? item.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 24vw"
                      className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                    />
                  </Link>
                ) : null}
              </div>
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2.5">
                  <ProjectStatusBadge status={item.status} />
                  <span className="text-xs font-medium text-pine-ink">{item.problemCategory}</span>
                  <span className="text-xs text-muted-foreground">{item.solutionType}</span>
                </div>
                <h2 className="mt-3 font-serif text-2xl leading-snug text-burgundy sm:text-[1.85rem]">
                  <Link
                    href={`/solutions/${item.slug}`}
                    className="hover:underline decoration-pine underline-offset-4"
                  >
                    {item.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-foreground/90">
                  {item.shortProblem}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  <strong className="font-medium text-foreground">Context: </strong>
                  {item.intendedContext}
                </p>
                <p className="mt-1.5 text-xs italic text-muted-foreground">{item.sampleDataLabel}</p>
              </div>
              <div className="flex items-start lg:col-span-2 lg:justify-end">
                <Link
                  href={`/solutions/${item.slug}`}
                  className="v1-hairline text-sm font-medium text-burgundy"
                >
                  Open detail
                  <ArrowUpRight className="h-4 w-4 text-pine-ink" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
