"use client";

import { FileText, House, School, UserRound, Users } from "lucide-react";
import { ConsoleNav, type NavGroup } from "@/components/console-nav";

/**
 * The teacher's console: the same rail as the admin one, minus the group that
 * is not theirs. There is no System heading here at all — not greyed out, not
 * present — because a destination a role may not use is a decision it should
 * not have to make. Classes disappear the same way when they are switched off.
 *
 * Making an exam is the "New exam" button above the groups, not a destination
 * of its own.
 */
const GROUPS = (useClasses: boolean, live: number): NavGroup[] => [
  {
    label: "Teaching",
    links: [
      { href: "/teacher", label: "Overview", exact: true, icon: House },
      {
        href: "/teacher/exams",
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
      { href: "/teacher/students", label: "Students & risk", icon: Users },
      ...(useClasses
        ? [{ href: "/teacher/classes", label: "My classes", icon: School }]
        : []),
    ],
  },
  {
    label: "Account",
    links: [{ href: "/teacher/profile", label: "My profile", icon: UserRound }],
  },
];

export function TeacherNav({
  email,
  name,
  useClasses,
  live = 0,
}: {
  email: string;
  name: string | null;
  useClasses: boolean;
  /** Exams being sat right now. */
  live?: number;
}) {
  return (
    <ConsoleNav
      groups={GROUPS(useClasses, live)}
      role="Instructor"
      name={name}
      email={email}
      newExamHref="/teacher/exams/new"
    />
  );
}
