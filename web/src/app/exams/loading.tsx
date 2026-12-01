// Shown the instant this page is opened, until its data arrives (see @/components/skeleton).
// This page has no sidebar, so neither does its placeholder.
import { ConsolePageSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <ConsolePageSkeleton />
    </main>
  );
}
