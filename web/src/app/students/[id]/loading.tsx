// Shown the instant this page is opened, shaped like the page itself, until its
// data arrives (see @/components/skeleton).
import { StudentRecordSkeleton, WithSidebar } from "@/components/skeleton";

export default function Loading() {
  return (
    <WithSidebar>
      <StudentRecordSkeleton />
    </WithSidebar>
  );
}
