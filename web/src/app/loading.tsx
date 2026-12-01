// Shown the instant a page is opened, until its data arrives. At the root it
// stands in for the student's dashboard; other areas have their own.
import { StudentHomeSkeleton, WithSidebar } from "@/components/skeleton";

export default function Loading() {
  return (
    <WithSidebar>
      <StudentHomeSkeleton />
    </WithSidebar>
  );
}
