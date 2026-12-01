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

// ------------------------------------------------------------------------
// One skeleton per console page, each arranged the way that page is.
// ------------------------------------------------------------------------

function TableCardBones({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-gray-200 bg-white">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <Bone className="h-4.5 w-40" />
        <Bone className="h-3.5 w-16" />
      </div>
      <div className="grid gap-4 border-b border-gray-100 px-5 py-2.5" style={{ gridTemplateColumns: `2fr repeat(${cols - 1}, 1fr)` }}>
        {Array.from({ length: cols }, (_, i) => (
          <Bone key={i} className="h-3 w-14" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div
          key={r}
          className="grid items-center gap-4 border-b border-gray-100 px-5 py-3 last:border-b-0"
          style={{ gridTemplateColumns: `2fr repeat(${cols - 1}, 1fr)` }}
        >
          <div className="space-y-1.5">
            <Bone className="h-3.5 w-3/4" />
            <Bone className="h-3 w-1/2" />
          </div>
          {Array.from({ length: cols - 1 }, (_, c) => (
            <Bone key={c} className="h-3.5 w-12" />
          ))}
        </div>
      ))}
    </div>
  );
}

function FormCardBones({ fields = 3, toggles = 0 }: { fields?: number; toggles?: number }) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-gray-200 bg-white">
      <div className="space-y-2 border-b border-gray-100 px-5 py-4">
        <Bone className="h-4.5 w-36" />
        <Bone className="h-3 w-64 max-w-full" />
      </div>
      <div className="space-y-5 p-5">
        {Array.from({ length: fields }, (_, i) => (
          <div key={i} className="space-y-2">
            <Bone className="h-3.5 w-24" />
            <Bone className="h-[42px] w-full rounded-[10px]" />
          </div>
        ))}
        {Array.from({ length: toggles }, (_, i) => (
          <div key={`t${i}`} className="flex items-center justify-between gap-4">
            <div className="space-y-1.5">
              <Bone className="h-3.5 w-44" />
              <Bone className="h-3 w-64 max-w-full" />
            </div>
            <Bone className="h-6 w-11 rounded-full" />
          </div>
        ))}
        <Bone className="h-[38px] w-28 rounded-[10px]" />
      </div>
    </div>
  );
}

/** A plain header with no button on the right. */
function TitleBones() {
  return (
    <div className="space-y-2.5">
      <Bone className="h-8 w-56 rounded-lg" />
      <Bone className="h-3.5 w-96 max-w-full" />
    </div>
  );
}

/** Admin overview: figures, recent exams beside health and keys, then charts. */
export function AdminOverviewSkeleton() {
  return (
    <Loading className="space-y-5">
      <HeaderBones />
      <StripBones />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <TableCardBones rows={5} cols={5} />
          <CardBones rows={3} />
        </div>
        <div className="space-y-5">
          <CardBones rows={4} />
          <CardBones rows={2} />
          <CardBones rows={3} />
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Bone className="h-56 rounded-[14px]" />
        <Bone className="h-56 rounded-[14px]" />
      </div>
    </Loading>
  );
}

/** Teacher overview: figures, who is sitting now beside what needs attention. */
export function TeacherOverviewSkeleton() {
  return (
    <Loading className="space-y-5">
      <HeaderBones />
      <StripBones />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <TableCardBones rows={5} cols={4} />
        <CardBones rows={4} />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <CardBones rows={5} />
        <CardBones rows={3} />
      </div>
    </Loading>
  );
}

/** Exams & quizzes: one long list of exams, each with its state on the right. */
export function ExamListSkeleton() {
  return (
    <Loading className="space-y-5">
      <HeaderBones />
      <div className="overflow-hidden rounded-[14px] border border-gray-200 bg-white">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="flex items-center gap-5 border-b border-gray-100 px-6 py-4.5 last:border-b-0">
            <div className="min-w-0 flex-1 space-y-2">
              <Bone className="h-3 w-24" />
              <Bone className="h-4.5 w-2/5" />
              <Bone className="h-3 w-40" />
            </div>
            <Bone className="h-7 w-20 rounded-full" />
            <Bone className="hidden h-3.5 w-20 sm:block" />
            <Bone className="h-4 w-4 rounded" />
          </div>
        ))}
      </div>
    </Loading>
  );
}

/** Making a new exam: a header and the one form. */
export function NewExamSkeleton() {
  return (
    <Loading className="space-y-6">
      <TitleBones />
      <FormCardBones fields={3} />
    </Loading>
  );
}

/** Students & risk: figures, the class projection, then every student by band. */
export function StudentsRiskSkeleton() {
  return (
    <Loading className="space-y-8">
      <TitleBones />
      <StripBones />
      <TableCardBones rows={3} cols={5} />
      <CardBones rows={6} />
      <CardBones rows={3} />
    </Loading>
  );
}

/** Accounts: tabs, a search bar and the table of people. */
export function AccountsSkeleton() {
  return (
    <Loading className="space-y-6">
      <HeaderBones />
      <div className="flex gap-2 border-b border-gray-200 pb-3">
        {[7, 6, 7.5].map((rem, i) => (
          <div key={i} style={{ width: `${rem}rem` }}>
            <Bone className="h-8 rounded-[10px]" />
          </div>
        ))}
      </div>
      <div className="overflow-hidden rounded-[14px] border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 px-6 py-4">
          <Bone className="h-9 min-w-48 flex-1 rounded-[10px]" />
          <Bone className="h-9 w-28 rounded-[10px]" />
          <Bone className="h-9 w-28 rounded-[10px]" />
        </div>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 border-b border-gray-100 px-6 py-3 last:border-b-0">
            <Bone className="h-8 w-8 rounded-full" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <Bone className="h-3.5 w-1/3" />
              <Bone className="h-3 w-1/4" />
            </div>
            <Bone className="h-5.5 w-20 rounded-full" />
            <Bone className="h-8 w-20 rounded-[10px]" />
          </div>
        ))}
      </div>
    </Loading>
  );
}

/** System health: figures, three cards side by side, then recent activity. */
export function HealthSkeleton() {
  return (
    <Loading className="space-y-5">
      <TitleBones />
      <StripBones cells={4} />
      <div className="grid items-start gap-5 lg:grid-cols-3">
        <CardBones rows={3} />
        <CardBones rows={3} />
        <CardBones rows={3} />
      </div>
      <TableCardBones rows={6} cols={4} />
    </Loading>
  );
}

/** AI provider keys: the form to add one, then each key with its state. */
export function KeysSkeleton() {
  return (
    <Loading className="space-y-8">
      <TitleBones />
      <FormCardBones fields={2} />
      <div className="overflow-hidden rounded-[14px] border border-gray-200 bg-white">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-4 border-b border-gray-100 px-5 py-4 last:border-b-0">
            <div className="min-w-0 flex-1 space-y-1.5">
              <Bone className="h-4 w-40" />
              <Bone className="h-3 w-56 max-w-full" />
            </div>
            <Bone className="h-5.5 w-16 rounded-full" />
            <Bone className="h-8 w-16 rounded-[10px]" />
          </div>
        ))}
      </div>
    </Loading>
  );
}

/** Settings: one card of switches and values. */
export function SettingsSkeleton() {
  return (
    <Loading className="space-y-8">
      <TitleBones />
      <FormCardBones fields={2} toggles={4} />
    </Loading>
  );
}

/** My profile: your details, your account, and (for staff) what you have done. */
export function ProfileSkeleton() {
  return (
    <Loading className="space-y-6">
      <TitleBones />
      <FormCardBones fields={2} />
      <CardBones rows={3} />
      <CardBones rows={4} />
    </Loading>
  );
}

/** My classes: a card per subject, each with its join code. */
export function ClassesSkeleton() {
  return (
    <Loading className="space-y-6">
      <TitleBones />
      {[0, 1].map((i) => (
        <div key={i} className="overflow-hidden rounded-[14px] border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <div className="space-y-2">
              <Bone className="h-4.5 w-48" />
              <Bone className="h-3 w-32" />
            </div>
            <Bone className="h-10 w-28 rounded-[10px]" />
          </div>
          <div className="space-y-3 p-5">
            <Bone className="h-3.5 w-2/3" />
            <Bone className="h-3.5 w-1/2" />
          </div>
        </div>
      ))}
    </Loading>
  );
}

/** One student: a way back, their name, figures, then every paper they sat. */
export function StudentRecordSkeleton() {
  return (
    <Loading className="space-y-5">
      <Bone className="h-3.5 w-32" />
      <TitleBones />
      <StripBones />
      <TableCardBones rows={6} cols={5} />
    </Loading>
  );
}

/** One sitting: a way back, the student, Answers and Recording, then each answer. */
export function SittingReviewSkeleton() {
  return (
    <Loading className="space-y-5">
      <Bone className="h-3.5 w-32" />
      <div className="flex flex-wrap items-end justify-between gap-6">
        <TitleBones />
        <Bone className="h-9 w-44 rounded-[10px]" />
      </div>
      <div className="overflow-hidden rounded-[14px] border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <Bone className="h-4.5 w-24" />
        </div>
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="space-y-2.5 border-b border-gray-100 px-5 py-4 last:border-b-0">
            <div className="flex items-center justify-between gap-4">
              <Bone className="h-4 w-3/5" />
              <Bone className="h-5.5 w-16 rounded-full" />
            </div>
            <Bone className="h-3.5 w-1/3" />
          </div>
        ))}
      </div>
    </Loading>
  );
}

/** Generating questions: a way back, the title, then the file to read from. */
export function GenerateSkeleton() {
  return (
    <Loading className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-3 border-b border-gray-200 pb-4">
        <Bone className="h-3.5 w-32" />
        <Bone className="h-8 w-72 max-w-full rounded-lg" />
        <Bone className="h-3.5 w-96 max-w-full" />
      </div>
      <Bone className="h-48 rounded-[14px]" />
      <div className="flex flex-wrap gap-3">
        <Bone className="h-[42px] w-40 rounded-[10px]" />
        <Bone className="h-[42px] w-40 rounded-[10px]" />
        <Bone className="h-[42px] w-36 rounded-[10px]" />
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
