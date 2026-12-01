"use client";

import { House } from "lucide-react";
import { ConsoleNav } from "@/components/console-nav";

/**
 * The student's sidebar: the same rail as the consoles, with one destination
 * and no search. It lives in its own client file because an icon is a
 * component, and a server page cannot hand a component to a client one.
 */
export function StudentNav({ email, name }: { email: string; name: string | null }) {
  return (
    <ConsoleNav
      email={email}
      name={name}
      role="Student"
      search={false}
      groups={[
        {
          label: "Menu",
          links: [{ href: "/", label: "Dashboard", exact: true, icon: House }],
        },
      ]}
    />
  );
}
