import Link from "next/link";

export type WorkspaceTab = "questions" | "settings" | "students" | "live" | "results";

/**
 * Where you are: "Exams / <title>", above the page title.
 *
 * It replaces a lone "← All exams & quizzes" link, which said how to leave but
 * not where you were.
 */
export function ExamBreadcrumb({ listHref, title }: { listHref: string; title: string }) {
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px] text-gray-500">
      <Link href={listHref} className="shrink-0 hover:text-gray-900">
        Exams &amp; quizzes
      </Link>
      <span aria-hidden>/</span>
      <span className="truncate text-gray-900">{title}</span>
    </nav>
  );
}

/**
 * The five parts of one exam, in the order the work is done: write it, set it
 * up, hand it out, watch it, read the results.
 *
 * Live and Results used to be a separate page reached by a button in the
 * header, so a teacher who was watching had to leave the exam to change it and
 * leave the monitor to fix a question. Now they are tabs of the same exam.
 * Until anyone can sit it they are shown but quiet: there is nothing to watch.
 */
export function ExamTabs({
  examId,
  current,
  questionCount,
  monitorReady,
}: {
  examId: string;
  current: WorkspaceTab;
  questionCount: number;
  /** Published, or somebody has already sat it. */
  monitorReady: boolean;
}) {
  const tabs: { id: WorkspaceTab; label: string; href: string; quiet?: boolean }[] = [
    { id: "questions", label: "Questions", href: `/exams/${examId}` },
    { id: "settings", label: "Settings", href: `/exams/${examId}?tab=settings` },
    { id: "students", label: "Students & schedule", href: `/exams/${examId}?tab=students` },
    { id: "live", label: "Live", href: `/exams/${examId}/monitor`, quiet: !monitorReady },
    { id: "results", label: "Results", href: `/exams/${examId}/monitor?view=results`, quiet: !monitorReady },
  ];

  return (
    <nav aria-label="Exam sections" className="-mx-1 overflow-x-auto border-b border-gray-200">
      <ul className="flex min-w-max gap-1 px-1">
        {tabs.map((t) => {
          const on = t.id === current;
          return (
            <li key={t.id}>
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                title={t.quiet ? "Nothing to show until the exam is published" : undefined}
                className={`-mb-px flex h-11 items-center gap-2 border-b-2 px-3 text-sm whitespace-nowrap ${
                  on
                    ? "border-teal-700 font-semibold text-gray-900"
                    : t.quiet
                      ? "border-transparent text-gray-400 hover:text-gray-700"
                      : "border-transparent text-gray-500 hover:text-gray-900"
                }`}
              >
                {t.label}
                {t.id === "questions" ? (
                  <span className="rounded-full bg-gray-100 px-1.75 text-[12px] font-medium tabular-nums text-gray-600">
                    {questionCount}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
