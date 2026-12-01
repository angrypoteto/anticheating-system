import { requireRole } from "@/lib/auth";

/**
 * Who may open anything in this area, checked once, here.
 *
 * The pages below check too, but each has a loading skeleton, and a check made
 * inside the page runs after the skeleton has started streaming: a student who
 * opened one got a 200 and a late redirect. A layout runs before its loading
 * boundary, so the redirect is sent at once, before anything else.
 */
export default async function Layout({ children }: { children: React.ReactNode }) {
  await requireRole("INSTRUCTOR", "ADMIN");
  return children;
}
