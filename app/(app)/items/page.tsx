import Link from "next/link";

import { Button } from "@/components/ui/button";
import { FiltersSidebar } from "@/components/filters-sidebar";
import { ItemsTable } from "@/components/items-table";
import {
  DownloadCsvButton,
  SelectionProvider,
} from "@/components/items-selection";
import { SavedQueryBar } from "@/components/saved-query-bar";
import { createClient } from "@/lib/supabase/server";
import { getLookups } from "@/lib/data/lookups";
import { applyFilters, filtersToParams, parseFilters } from "@/lib/filters";
import { resolveSort } from "@/lib/sort";

export default async function ItemsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const { column, ascending } = resolveSort(
    typeof sp.sort === "string" ? sp.sort : undefined,
    typeof sp.dir === "string" ? sp.dir : undefined,
  );

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let query = supabase
    .from("work_items_view")
    .select("*")
    .order(column, { ascending, nullsFirst: false });
  query = applyFilters(query, filters);

  const [{ data: rows }, lookups, { data: saved }, { data: profile }] =
    await Promise.all([
      query,
      getLookups(),
      supabase.from("saved_queries").select("*").order("name"),
      supabase
        .from("profiles")
        .select("id, is_admin")
        .eq("id", user?.id ?? "")
        .maybeSingle(),
    ]);

  const personal = (saved ?? []).filter((q) => q.scope === "personal");
  const team = (saved ?? []).filter((q) => q.scope === "team");

  // Preserve the current filters/sort so creating an item returns to this view.
  const viewParams = new URLSearchParams(filtersToParams(filters));
  if (typeof sp.sort === "string") viewParams.set("sort", sp.sort);
  if (typeof sp.dir === "string") viewParams.set("dir", sp.dir);
  const viewQuery = viewParams.toString();
  const currentView = viewQuery ? `/items?${viewQuery}` : "/items";
  const newItemHref = `/items/new?from=${encodeURIComponent(currentView)}`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">Work items</h1>
          <div className="mt-2 h-[3px] w-8 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />
        </div>
        <Button size="sm" render={<Link href={newItemHref} />}>
          New item
        </Button>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <FiltersSidebar
          initial={filters}
          statuses={lookups.statuses}
          labels={lookups.labels}
          profiles={lookups.profiles}
          className="lg:w-72 lg:shrink-0"
        />

        <div className="min-w-0 flex-1 space-y-4">
          <SavedQueryBar
            personal={personal}
            team={team}
            currentParams={filtersToParams(filters)}
            isAdmin={profile?.is_admin ?? false}
            currentUserId={profile?.id ?? ""}
          />

          <SelectionProvider rows={rows ?? []}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {rows?.length ?? 0} item{rows?.length === 1 ? "" : "s"}
              </p>
              <DownloadCsvButton />
            </div>

            {!rows?.length ? (
              <p className="text-sm text-muted-foreground">No items match.</p>
            ) : (
              <ItemsTable
                rows={rows}
                statuses={lookups.statuses}
                profiles={lookups.profiles}
                labels={lookups.labels}
              />
            )}
          </SelectionProvider>
        </div>
      </div>
    </div>
  );
}
