"use client";

import { Activity, FileText, House, KeyRound, Settings, UserRound, Users, School } from "lucide-react";
import { ConsoleNav, type NavGroup } from "@/components/console-nav";

/**
 * The admin's destinations, in groups.
 *
 * Flat, they were a list to read; grouped, they are a place to look. The
 * headings say what a group is *for* — teaching, people, the machinery — so an
 * admin who wants the provider keys goes to System without reading the rest.
 *
 * Making an exam is the "New exam" button above the groups, not a destination
 * of its own: it used to sit here as "Generate exams" beside "Exams & quizzes",
 * two menu items for one job.
 */
const GROUPS = (useClasses: boolean, live: number): NavGroup[] => [
  {
    label: "Teaching",
    links: [
      { href: "/admin", label: "Overview", exact: true, icon: House },
      {
        href: "/admin/exams",
        label: "Exams & quizzes",
        icon: FileText,
        also: ["/exams/"],
        ...(live > 0 ? { tag: `${live} live`, tagTone: "live" as const } : {}),
      },
    ],
  },
  {
    label: "People",
    links: [
      { href: "/admin/students", label: "Students & risk", icon: Users },
      {
        href: "/admin/accounts",
        label: useClasses ? "Accounts & classes" : "Accounts",
        icon: School,
      },
    ],
  },
  {
    label: "System",
    links: [
      { href: "/admin/health", label: "Health", icon: Activity },
      { href: "/admin/keys", label: "AI provider keys", icon: KeyRound },
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
  {
    label: "Account",
    links: [{ href: "/admin/profile", label: "My profile", icon: UserRound }],
  },
];

export function AdminNav({
  email,
  name,
  useClasses,
  live = 0,
}: {
  email: string;
  name?: string | null;
  useClasses: boolean;
  /** Exams being sat right now. */
  live?: number;
}) {
  return (
    <ConsoleNav
      groups={GROUPS(useClasses, live)}
      role="Administrator"
      name={name}
      email={email}
      newExamHref="/admin/exams/new"
    />
  );
}
