import { requireRole } from "@/lib/auth";
import { AdminNav } from "./nav";
import { classesEnabled } from "@/lib/settings";
import { liveExamCount } from "@/lib/live-exams";

/** Every /admin route is admin-only and shares the sidebar. */
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireRole("ADMIN");
  const [useClasses, live] = await Promise.all([classesEnabled(), liveExamCount()]);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 lg:flex-row dark:bg-gray-950">
      <AdminNav email={admin.email} name={admin.full_name} useClasses={useClasses} live={live} />
      <div className="min-w-0 flex-1">
        <div className="p-6 lg:px-10 lg:pt-7.5 lg:pb-11">{children}</div>
      </div>
    </div>
  );
}
