// Shown the instant this page is opened, shaped like the page itself, until its
// data arrives (see @/components/skeleton).
import { SittingReviewSkeleton, WithSidebar } from "@/components/skeleton";

export default function Loading() {
  return (
    <WithSidebar>
      <SittingReviewSkeleton />
    </WithSidebar>
  );
}
