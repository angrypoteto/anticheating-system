/**
 * Placeholders shown while a page loads.
 *
 * Each one is the page's own outline drawn in grey: the same sidebar, header,
 * strips and cards in the same places, so when the real page arrives nothing
 * jumps and the eye is already where the content lands. A spinner says "wait";
 * a skeleton says "this is what is coming".
 *
 * Server components with no data: they render the instant a link is followed.
 * Screen readers hear one "Loading" instead of a list of empty shapes.
 */

export function Bone({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`skeleton ${className}`} />;
}

function Loading({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">Loading</span>
      {children}
    </div>
  );
}

/** The console sidebar, for pages that draw their own (an exam, a student). */
export function SidebarSkeleton() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col gap-5 border-r border-gray-200 bg-white px-3.5 pt-5.5 lg:flex">
      <div className="flex items-center gap-2.5 px-2.5">
        <Bone className="h-5 w-5 rounded-md" />
        <Bone className="h-4 w-24" />
      </div>
      <Bone className="h-10 rounded-[10px]" />
      <Bone className="h-10 rounded-[10px]" />
      <div className="flex flex-col gap-2 pt-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-2.5 px-2.5 py-1.5">
            <Bone className="h-4.5 w-4.5 rounded-md" />
            <Bone className="h-3.5 w-28" />
          </div>
        ))}
      </div>
    </aside>
  );
}

function HeaderBones({ wide = false }: { wide?: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="space-y-2.5">
        <Bone className={`h-8 ${wide ? "w-80" : "w-56"} max-w-full rounded-lg`} />
        <Bone className="h-3.5 w-72 max-w-full" />
      </div>
      <Bone className="h-[38px] w-32 rounded-[10px]" />
    </div>
  );
}

function StripBones({ cells = 4 }: { cells?: number }) {
  return (
    <div className="grid gap-px overflow-hidden rounded-[14px] border border-gray-200 bg-gray-100 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: cells }, (_, i) => (
        <div key={i} className="space-y-3 bg-white px-5.5 py-4.5">
          <Bone className="h-3 w-20" />
          <Bone className="h-8 w-16 rounded-lg" />
          <Bone className="h-3 w-28" />
        </div>
      ))}
    </div>
  );
}

function CardBones({ rows = 4 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-gray-200 bg-white">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <Bone className="h-4.5 w-36" />
        <Bone className="h-3.5 w-16" />
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-gray-100 px-5 py-3.5 last:border-b-0">
          <div className="min-w-0 flex-1 space-y-2">
            <Bone className="h-3.5 w-1/2" />
            <Bone className="h-3 w-1/3" />
          </div>
          <Bone className="h-5.5 w-16 rounded-full" />
        </div>
      ))}
    </div>
  );
}

/** A console page: header, figures, then a main column and a side column. */
export function ConsolePageSkeleton() {
  return (
    <Loading className="space-y-5">
      <HeaderBones />
      <StripBones />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <CardBones rows={5} />
        <CardBones rows={3} />
      </div>
    </Loading>
  );
}

function TabBones() {
  return (
    <div className="flex gap-5 border-b border-gray-200 pb-3">
      {/* Questions, Settings, Students & schedule, Live, Results */}
      {[5, 4, 8, 2.5, 4].map((rem, i) => (
        <div key={i} style={{ width: `${rem}rem` }}>
          <Bone className="h-3.5" />
        </div>
      ))}
    </div>
  );
}

/** One exam: breadcrumb, title, tabs, the questions and the side column. */
export function ExamWorkspaceSkeleton() {
  return (
    <Loading className="space-y-6">
      <Bone className="h-3.5 w-48" />
      <HeaderBones wide />
      <TabBones />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-4">
          <div className="flex gap-2">
            <Bone className="h-[38px] w-40 rounded-[10px]" />
            <Bone className="h-[38px] w-48 rounded-[10px]" />
          </div>
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-3.5 rounded-[14px] border border-gray-200 bg-white p-5">
              <Bone className="h-3 w-40" />
              <Bone className="h-5 w-3/4" />
              <div className="grid grid-cols-2 gap-2">
                <Bone className="h-10 rounded-[10px]" />
                <Bone className="h-10 rounded-[10px]" />
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-5">
          <CardBones rows={3} />
          <CardBones rows={4} />
        </div>
      </div>
    </Loading>
  );
}

/** The live monitor: tabs, filter chips, the class list and the student panel. */
export function MonitorSkeleton() {
  return (
    <Loading className="space-y-6">
      <Bone className="h-3.5 w-48" />
      <HeaderBones wide />
      <TabBones />
      <div className="flex flex-wrap gap-2">
        {[9, 7, 6.5, 7, 6].map((w, i) => (
          <div key={i} style={{ width: `${w}rem` }}>
            <Bone className="h-9 rounded-full" />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-start gap-5">
        <div className="min-w-0 flex-[999_1_520px]">
          <CardBones rows={6} />
        </div>
        <div className="min-w-0 flex-[1_1_340px] space-y-3 rounded-[14px] border border-gray-200 bg-white p-5">
          <Bone className="h-5 w-40" />
          <Bone className="h-3 w-28" />
          <Bone className="mt-4 h-24 rounded-[10px]" />
          <Bone className="h-3.5 w-full" />
          <Bone className="h-3.5 w-5/6" />
        </div>
      </div>
    </Loading>
  );
}

/** The student's dashboard: greeting, the open exam, then results. */
export function StudentHomeSkeleton() {
  return (
    <Loading className="mx-auto max-w-5xl space-y-8 px-6 pt-8 pb-12 sm:px-10">
      <div className="space-y-2.5">
        <Bone className="h-9 w-72 max-w-full rounded-lg" />
        <Bone className="h-4 w-96 max-w-full" />
      </div>
      <div className="flex flex-col gap-5 rounded-[14px] border border-gray-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2.5">
          <Bone className="h-3 w-32" />
          <Bone className="h-6 w-64 max-w-full rounded-lg" />
          <Bone className="h-3.5 w-48" />
        </div>
        <Bone className="h-[46px] w-36 rounded-[10px]" />
      </div>
      <CardBones rows={3} />
    </Loading>
  );
}

/** The exam itself: the top bar, the paper map and one question. */
export function ExamPaperSkeleton() {
  return (
    <Loading className="flex min-h-screen flex-col bg-gray-50">
      <div className="flex items-center justify-between gap-5 border-b border-gray-200 bg-white px-7 py-3.5">
        <Bone className="h-4 w-56" />
        <Bone className="h-6 w-20 rounded-lg" />
      </div>
      <div className="flex flex-1 justify-center px-8 py-16">
        <div className="w-full max-w-3xl space-y-4">
          <Bone className="h-3.5 w-36" />
          <Bone className="h-8 w-full rounded-lg" />
          <Bone className="h-8 w-2/3 rounded-lg" />
          <div className="space-y-2.5 pt-6">
            {[0, 1, 2, 3].map((i) => (
              <Bone key={i} className="h-15 rounded-[10px]" />
            ))}
          </div>
        </div>
      </div>
    </Loading>
  );
}

/** A small centred card: sign-in, sign-up, welcome, an exam link. */
export function CenteredSkeleton() {
  return (
    <Loading className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-[392px] space-y-4">
        <Bone className="h-6 w-28" />
        <Bone className="h-9 w-64 rounded-lg" />
        <Bone className="h-4 w-56" />
        <Bone className="mt-6 h-[46px] rounded-[10px]" />
        <Bone className="h-[46px] rounded-[10px]" />
        <Bone className="h-[46px] rounded-[10px]" />
      </div>
    </Loading>
  );
}

/** For pages under /exams and /students, which draw the console themselves. */
export function WithSidebar({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50 lg:flex-row">
      <SidebarSkeleton />
      <div className="min-w-0 flex-1 p-6 lg:px-10 lg:pt-7.5 lg:pb-11">{children}</div>
    </div>
  );
}
