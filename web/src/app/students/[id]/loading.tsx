// Shown the instant this page is opened, until its data arrives (see @/components/skeleton).
import { ConsolePageSkeleton, WithSidebar } from "@/components/skeleton";

export default function Loading() {
  return (
    <WithSidebar>
      <ConsolePageSkeleton />
    </WithSidebar>
  );
}
