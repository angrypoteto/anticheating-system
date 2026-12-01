"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { setProtectionLevel } from "../actions";
import { LEVELS, type LevelId } from "@/lib/protection";

/**
 * Relaxed, Standard or Strict, chosen with one click beside the questions.
 *
 * The full set of switches is still on the Settings tab ("Customise each
 * safeguard"); this is the shortcut for the teacher who only wants to say how
 * careful to be. When the switches match no level the picker says "Custom" and
 * selects nothing, rather than pretending.
 */
export function ProtectionPicker({
  examId,
  current,
  settingsHref,
}: {
  examId: string;
  current: LevelId | "custom";
  settingsHref: string;
}) {
  const [chosen, setChosen] = useState(current);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const pick = (id: LevelId) => {
    if (id === chosen || pending) return;
    const before = chosen;
    setChosen(id);
    setMessage(null);
    start(async () => {
      const result = await setProtectionLevel(examId, id);
      if (result.error) {
        setChosen(before);
        setMessage({ ok: false, text: result.error });
      } else {
        setMessage({ ok: true, text: result.success ?? "Saved." });
      }
    });
  };

  return (
    <section className="rounded-[14px] border border-gray-200 bg-white px-5 py-4.5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[16px] text-gray-900">Cheating protection</h2>
        {chosen === "custom" ? (
          <span className="text-[12.5px] font-medium text-gray-500">Custom</span>
        ) : null}
      </div>

      <div role="radiogroup" aria-label="Protection level" className="mt-3 flex flex-col gap-2">
        {LEVELS.map((l) => {
          const on = l.id === chosen;
          return (
            <button
              key={l.id}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={pending}
              onClick={() => pick(l.id)}
              className={`flex items-start gap-3 rounded-[10px] border px-3 py-2.5 text-left ${
                on ? "border-teal-700 bg-teal-50 ring-1 ring-teal-700" : "border-gray-200 hover:border-gray-300"
              } disabled:cursor-wait`}
            >
              <span
                aria-hidden
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  on ? "border-teal-700" : "border-gray-300"
                }`}
              >
                {on ? <span className="h-2 w-2 rounded-full bg-teal-700" /> : null}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-gray-900">{l.name}</span>
                <span className="block text-[12.5px] leading-snug text-gray-500">{l.says}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-[13px]">
        <Link href={settingsHref} className="font-semibold whitespace-nowrap text-teal-700 hover:text-teal-800">
          Customise
        </Link>
        <span role="status" className={message?.ok === false ? "text-red-700" : "text-green-700"}>
          {pending ? <span className="text-gray-500">Saving…</span> : message?.text}
        </span>
      </div>
    </section>
  );
}
