// Shown the instant this page is opened, shaped like the page itself, until its
// data arrives (see @/components/skeleton).
// This page has no sidebar, so neither does its placeholder.
import { ExamListSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <main className="min-h-screen bg-gray-50 p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        <ExamListSkeleton />
      </div>
    </main>
  );
}
