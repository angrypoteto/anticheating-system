import type { LockdownConfig } from "@/lib/exam-config";

/** The lockdown switches a protection level sets. */
export type Protection = Pick<
  LockdownConfig,
  "fullscreenRequired" | "blockCopyPaste" | "honeypot" | "recordScreen" | "detectExtensions" | "maxStrikes"
>;

export type LevelId = "relaxed" | "standard" | "strict";

/**
 * Three levels a teacher can choose between without knowing what a honeypot
 * is. Each is only a set of the switches on the Settings tab; choosing one sets
 * them, and changing a switch by hand is "Custom". Nothing is lost by the
 * shortcut.
 *
 * Shared by the Settings tab and the one-click picker beside the questions, so
 * the two can never describe the same level differently.
 */
export const LEVELS: { id: LevelId; name: string; says: string; rules: Protection }[] = [
  {
    id: "relaxed",
    name: "Relaxed",
    says: "For practice quizzes. Leaving the page is noted, but nothing is locked.",
    rules: { fullscreenRequired: false, blockCopyPaste: false, honeypot: true, recordScreen: false, detectExtensions: false, maxStrikes: 5 },
  },
  {
    id: "standard",
    name: "Standard",
    says: "Fullscreen, no copy and paste. Handed in after 3 warnings.",
    rules: { fullscreenRequired: true, blockCopyPaste: true, honeypot: true, recordScreen: false, detectExtensions: true, maxStrikes: 3 },
  },
  {
    id: "strict",
    name: "Strict",
    says: "Everything in Standard, plus a recording of their screen. Handed in after 2 warnings.",
    rules: { fullscreenRequired: true, blockCopyPaste: true, honeypot: true, recordScreen: true, detectExtensions: true, maxStrikes: 2 },
  },
];

export const sameRules = (a: Protection, b: Protection) =>
  (Object.keys(b) as (keyof Protection)[]).every((k) => a[k] === b[k]);

/** Which level a set of switches amounts to, or "custom" when none matches. */
export const levelOf = (rules: Protection): LevelId | "custom" =>
  LEVELS.find((l) => sameRules(rules, l.rules))?.id ?? "custom";
