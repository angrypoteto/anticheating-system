"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, FileText, Search, UserRound, Compass } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export type Destination = { label: string; href: string };

type Item = {
  id: string;
  kind: "page" | "exam" | "student";
  label: string;
  detail?: string;
  href: string;
};

function KindIcon({ kind }: { kind: Item["kind"] }) {
  if (kind === "exam") return <FileText className="h-4 w-4" aria-hidden />;
  if (kind === "student") return <UserRound className="h-4 w-4" aria-hidden />;
  return <Compass className="h-4 w-4" aria-hidden />;
}

const STATUS_WORD: Record<string, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  ARCHIVED: "Closed",
};

/**
 * Jump to any page, exam or student by typing a few letters (Ctrl+K or ⌘K).
 *
 * Exams and students are read through the signed-in person's own session, so
 * row-level security decides what can be found: a teacher finds their own
 * exams and their own students, an admin finds everything. They are loaded the
 * first time the box opens, not on every page, so the console pays nothing for
 * a search nobody runs.
 */
export function CommandPalette({
  onClose: close,
  destinations,
  origin = null,
}: {
  onClose: () => void;
  destinations: Destination[];
  /**
   * Where the box opens from: the search button in the sidebar. It grows out
   * of that spot and glides to the middle of the screen, and shrinks back
   * into it on the way out. Without one it fades in where it stands.
   */
  origin?: DOMRect | null;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  // The transform that puts the open box exactly over the button it came from.
  const fromOrigin = () => {
    const el = box.current;
    if (!el || !origin) return null;
    const to = el.getBoundingClientRect();
    return `translate(${origin.left - to.left}px, ${origin.top - to.top}px) scale(${origin.width / to.width}, ${origin.height / to.height})`;
  };
  const still = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

  // Open: from the button to the middle.
  useEffect(() => {
    const el = box.current;
    const start = fromOrigin();
    if (!el || !start || still()) return;
    el.animate(
      [
        { transform: start, opacity: 0.5, borderRadius: "10px" },
        { transform: "none", opacity: 1, borderRadius: "14px" },
      ],
      { duration: 420, easing: EASE },
    );
    // Measured once, on opening; the origin does not change while it is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close: back into the button, then unmount.
  const onClose = () => {
    if (closing.current) return;
    closing.current = true;
    const el = box.current;
    const end = fromOrigin();
    if (!el || !end || still()) return close();
    backdrop.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: EASE, fill: "forwards" });
    el.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: end, opacity: 0 },
      ],
      { duration: 280, easing: EASE, fill: "forwards" },
    ).onfinish = () => close();
  };
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [records, setRecords] = useState<Item[] | null>(null);

  // Load exams and students when the box opens. The box is only mounted while
  // it is open, so every opening starts empty and reads the current list.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const [{ data: exams }, { data: students }] = await Promise.all([
        supabase
          .from("exams")
          .select("id, title, status")
          .order("updated_at", { ascending: false })
          .limit(300),
        supabase
          .from("users")
          .select("id, full_name, email")
          .eq("role", "STUDENT")
          .order("full_name")
          .limit(1000),
      ]);
      if (cancelled) return;
      setRecords([
        ...(exams ?? []).map(
          (e): Item => ({
            id: `exam-${e.id}`,
            kind: "exam",
            label: e.title,
            detail: STATUS_WORD[e.status] ?? e.status,
            href: `/exams/${e.id}`,
          }),
        ),
        ...(students ?? []).map(
          (s): Item => ({
            id: `student-${s.id}`,
            kind: "student",
            label: s.full_name || s.email,
            detail: s.full_name ? s.email : undefined,
            href: `/students/${s.id}`,
          }),
        ),
      ]);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const results = useMemo(() => {
    const pages: Item[] = destinations.map((d) => ({
      id: `page-${d.href}`,
      kind: "page",
      label: d.label,
      href: d.href,
    }));
    const q = query.trim().toLowerCase();
    if (!q) {
      // Nothing typed: the pages, then the exams worked on most recently.
      return [...pages, ...(records ?? []).filter((r) => r.kind === "exam").slice(0, 5)];
    }
    const hit = (i: Item) =>
      i.label.toLowerCase().includes(q) || (i.detail ?? "").toLowerCase().includes(q);
    const exams = (records ?? []).filter((r) => r.kind === "exam" && hit(r)).slice(0, 8);
    const students = (records ?? []).filter((r) => r.kind === "student" && hit(r)).slice(0, 8);
    return [...pages.filter(hit), ...exams, ...students];
  }, [query, records, destinations]);

  const go = (item: Item | undefined) => {
    if (!item) return;
    // Going somewhere: no need to fly back first.
    close();
    router.push(item.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      ref={backdrop}
      // The page behind goes soft and a little darker, so the search box is
      // the one sharp thing on screen.
      className="animate-fade-in fixed inset-0 z-50 flex items-start justify-center bg-gray-900/25 px-4 pt-[12vh] backdrop-blur-md"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        // Transforms are measured from the top-left corner, the same corner the
        // button's position is measured from.
        style={{ transformOrigin: "top left" }}
        className={`${origin ? "" : "animate-pop-in "}w-full max-w-xl overflow-hidden rounded-[14px] border border-gray-200 bg-white shadow-[0_24px_48px_-16px_rgba(14,17,22,0.35)]`}
      >
        <div className="flex items-center gap-2.5 border-b border-gray-100 px-4">
          <Search className="h-4.5 w-4.5 shrink-0 text-gray-500" aria-hidden />
          <input
            ref={input}
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search exams, students and pages"
            aria-label="Search exams, students and pages"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={results[active]?.id}
            className="h-13 min-w-0 flex-1 bg-transparent text-[15px] text-gray-900 outline-none placeholder:text-gray-400"
          />
          <kbd className="rounded-md border border-gray-200 px-1.5 text-[11.5px] text-gray-500">Esc</kbd>
        </div>

        <ul id="palette-results" role="listbox" className="max-h-[50vh] overflow-y-auto p-1.5">
          {results.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-gray-500">
              {records ? "Nothing matches that." : "Loading…"}
            </li>
          ) : (
            results.map((item, i) => (
              <li
                key={item.id}
                id={item.id}
                role="option"
                aria-selected={i === active}
                onPointerMove={() => setActive(i)}
                onClick={() => go(item)}
                className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                  i === active ? "bg-teal-50 text-gray-900" : "text-gray-700"
                }`}
              >
                <span className={i === active ? "text-teal-700" : "text-gray-400"}>
                  <KindIcon kind={item.kind} />
                </span>
                <span className="min-w-0 flex-1 truncate font-medium">{item.label}</span>
                {item.detail ? (
                  <span className="max-w-[40%] shrink-0 truncate text-[12.5px] text-gray-500">
                    {item.detail}
                  </span>
                ) : null}
                {i === active ? (
                  <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden />
                ) : null}
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
