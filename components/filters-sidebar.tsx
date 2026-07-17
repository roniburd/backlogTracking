"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ChevronDown, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { profileName } from "@/lib/format";
import {
  DATE_PRESETS,
  EMPTY_FILTERS,
  filtersToParams,
  hasActiveFilters,
  presetRange,
  type Filters,
} from "@/lib/filters";
import type { Label as LabelRow, Profile, Status } from "@/lib/db";
import { cn } from "@/lib/utils";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

/**
 * Collapsible section built on native <details>/<summary> — accessible and
 * keyboard-driven with no JS. Filter values live in React state independent of
 * a section's open/closed state, so the collapse can stay uncontrolled.
 */
function Section({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details open={defaultOpen} className="group border-b last:border-b-0">
      <summary className="flex cursor-pointer list-none items-center justify-between py-2.5 text-xs font-medium text-muted-foreground select-none [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-2 pb-3">{children}</div>
    </details>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1 text-sm",
        active
          ? "border-foreground bg-foreground text-background"
          : "text-muted-foreground hover:bg-muted",
      )}
    >
      {children}
    </button>
  );
}

export function FiltersSidebar({
  initial,
  statuses,
  labels,
  profiles,
  className,
}: {
  initial: Filters;
  statuses: Status[];
  labels: LabelRow[];
  profiles: Profile[];
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [f, setF] = useState<Filters>(initial);

  function toggle(list: string[], id: string) {
    return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  }

  // Keep the current sort while swapping filter params.
  function withSort(sp: URLSearchParams) {
    const sort = params.get("sort");
    const dir = params.get("dir");
    if (sort) sp.set("sort", sort);
    if (dir) sp.set("dir", dir);
    return sp;
  }

  function apply(next: Filters) {
    const sp = withSort(new URLSearchParams());
    Object.entries(filtersToParams(next)).forEach(([k, v]) => sp.set(k, v));
    router.push(`${pathname}?${sp.toString()}`);
  }

  function clearAll() {
    setF(EMPTY_FILTERS);
    const sp = withSort(new URLSearchParams());
    router.push(sp.toString() ? `${pathname}?${sp.toString()}` : pathname);
  }

  return (
    <aside
      className={cn(
        "rounded-md border bg-muted/30 p-3 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto",
        className,
      )}
    >
      <Section title="Search">
        <Label htmlFor="q" className="sr-only">
          Search descriptions
        </Label>
        <Input
          id="q"
          value={f.q}
          placeholder="Search descriptions…"
          onChange={(e) => setF({ ...f, q: e.target.value })}
          onKeyDown={(e) => e.key === "Enter" && apply(f)}
        />
        <div className="flex gap-1.5">
          <Chip active={!f.qNot} onClick={() => setF({ ...f, qNot: false })}>
            Contains
          </Chip>
          <Chip active={f.qNot} onClick={() => setF({ ...f, qNot: true })}>
            Excludes
          </Chip>
        </div>
      </Section>

      <Section title="Status">
        <div className="flex flex-wrap gap-1.5">
          {statuses.map((s) => (
            <Chip
              key={s.id}
              active={f.statuses.includes(s.id)}
              onClick={() => setF({ ...f, statuses: toggle(f.statuses, s.id) })}
            >
              {s.label}
            </Chip>
          ))}
          <Chip active={f.stale} onClick={() => setF({ ...f, stale: !f.stale })}>
            Needs update
          </Chip>
        </div>
      </Section>

      <Section title="Owner">
        <Label htmlFor="owner" className="sr-only">
          Owner (any role)
        </Label>
        <select
          id="owner"
          value={f.owner}
          onChange={(e) => setF({ ...f, owner: e.target.value })}
          className={selectClass}
        >
          <option value="">Anyone</option>
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {profileName(p)}
            </option>
          ))}
        </select>
      </Section>

      <Section title="Target date">
        <div className="flex flex-wrap gap-1.5">
          {DATE_PRESETS.map((preset) => (
            <Chip
              key={preset.key}
              active={false}
              onClick={() => setF({ ...f, ...presetRange(preset.days) })}
            >
              {preset.label}
            </Chip>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="from" className="text-xs">
              From
            </Label>
            <Input
              id="from"
              type="date"
              value={f.from}
              onChange={(e) => setF({ ...f, from: e.target.value })}
            />
          </div>
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="to" className="text-xs">
              To
            </Label>
            <Input
              id="to"
              type="date"
              value={f.to}
              onChange={(e) => setF({ ...f, to: e.target.value })}
            />
          </div>
        </div>
      </Section>

      {labels.length > 0 && (
        <Section title="Labels">
          <div className="flex flex-wrap gap-1.5">
            {labels.map((l) => (
              <Chip
                key={l.id}
                active={f.labels.includes(l.id)}
                onClick={() => setF({ ...f, labels: toggle(f.labels, l.id) })}
              >
                {l.name}
              </Chip>
            ))}
          </div>
        </Section>
      )}

      <div className="mt-3 flex items-center gap-2">
        <Button size="sm" className="flex-1" onClick={() => apply(f)}>
          Apply
        </Button>
        {hasActiveFilters(f) && (
          <Button size="sm" variant="ghost" onClick={clearAll}>
            <X className="size-3.5" /> Clear
          </Button>
        )}
      </div>
    </aside>
  );
}
