import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import { loadEnrolment } from "@/lib/enrolment";
import { readAllRows } from "@/lib/read-all";
import { classesEnabled } from "@/lib/settings";
import { classLabel } from "@/lib/classes";
import { presetFor } from "@/lib/ai/providers";
import { describeFlag, parseReason } from "@/lib/submission";
import {
  Card,
  CardLink,
  Empty,
  FactRow,
  FactValue,
  ListRow,
  PageHeader,
  Pill,
  PrimaryAction,
  Reachable,
  RowWhen,
  Stat,
  Stats,
} from "./ui";
import { FirstRun } from "./first-run";
import { LiveStatus } from "./live-status";
import { ClassProgressChart, ExamsByInstructorChart } from "./charts";

export const dynamic = "force-dynamic";

const since = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

/** Manila time, since that is where the exams are actually sat. */
const shortDate = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleDateString("en-PH", {
        day: "numeric",
        month: "short",
        timeZone: "Asia/Manila",
      })
    : "—";

type ExamRow = {
  id: string;
  title: string;
  status: string;
  section_id: string | null;
  created_by_id: string | null;
  created_at: string;
  published_at: string | null;
  opens_at: string | null;
  closes_at: string | null;
  subjects: { name: string } | { name: string }[] | null;
  exam_sections: { section_id: string }[] | null;
};

type SessionRow = {
  id: string;
  exam_id: string;
  student_id: string;
  status: string;
  score: number | null;
  submitted_at: string | null;
  submitted_reason: string | null;
};

export const metadata: Metadata = { title: "Overview" };

export default async function AdminOverview() {
  const admin = createAdminClient();
  const day = since(24);

  const [
    { data: settings },
    { data: users, error: usersError },
    { data: sections },
    { data: exams },
    sessions,
    { data: openFlags },
    { data: keys },
    { data: backups },
    storage,
    enrolment,
  ] = await Promise.all([
    admin
      .from("system_settings")
      .select("pass_threshold, institution_name, classes_enabled, allow_class_self_join")
      .eq("id", true)
      .maybeSingle(),
    admin.from("users").select("id, email, full_name, role, status"),
    admin.from("sections").select("id, name, subject"),
    admin
      .from("exams")
      .select(
        "id, title, status, section_id, created_by_id, created_at, published_at, opens_at, closes_at, subjects(name), exam_sections(section_id)",
      )
      .order("created_at", { ascending: false }),
    readAllRows<SessionRow>((f, to) =>
      admin
        .from("exam_sessions")
        .select("id, exam_id, student_id, status, score, submitted_at, submitted_reason")
        .range(f, to),
    ),
    admin.from("flags").select("id, session_id, type, occurred_at").is("resolution", null),
    admin
      .from("ai_provider_keys")
      .select("id, label, provider, key_hint, status, last_error")
      .order("created_at", { ascending: true }),
    admin
      .from("backup_runs")
      .select("started_at, status")
      .order("started_at", { ascending: false })
      .limit(1),
    // The only reachability check the server can honestly make for Storage.
    admin.storage.listBuckets(),
    loadEnrolment(admin),
  ]);

  const useClasses = await classesEnabled();
  const now = Date.now();

  const passThreshold = Number(settings?.pass_threshold ?? 75);
  const activeKeysAtSetup = (keys ?? []).filter((k) => k.status === "ACTIVE").length;
  const students = (users ?? []).filter((u) => u.role === "STUDENT");
  const allExams = (exams ?? []) as unknown as ExamRow[];
  const published = allExams.filter((e) => e.status === "PUBLISHED");

  /** Published is not open: an exam whose window has passed is neither. */
  const windowOf = (e: ExamRow): "open" | "closed" | "scheduled" | null => {
    if (e.status !== "PUBLISHED") return null;
    if (e.closes_at && new Date(e.closes_at).getTime() <= now) return "closed";
    if (e.opens_at && new Date(e.opens_at).getTime() > now) return "scheduled";
    return "open";
  };

  const openNow = published.filter((e) => windowOf(e) === "open").length;

  const graded = (sessions ?? []).filter((s) => typeof s.score === "number");
  const average = graded.length
    ? Math.round(graded.reduce((t, s) => t + (s.score ?? 0), 0) / graded.length)
    : null;

  const flaggedSittings = new Set((openFlags ?? []).map((f) => f.session_id)).size;

  // A school with no accounts and no exams has nothing to administer yet.
  if (!students.length && !allExams.length) {
    return (
      <FirstRun
        greeting={`Welcome to ${settings?.institution_name ?? "Proctorly"}`}
        lede="Nothing has been set up yet. Three things and your first class can sit a paper."
        action={{
          href: "/admin/accounts",
          label: "Add the first accounts",
          title: "Add people",
          detail:
            "Instructors set the papers and students sit them. Add an account here, or let students register themselves and put them into a class afterwards.",
        }}
        steps={[
          { label: "System ready", note: "Signed in as an administrator.", done: true },
          { label: "Add people", note: "Instructors first, then students.", done: false },
          {
            label: "Add a provider key",
            note: `${activeKeysAtSetup} stored. Generation needs at least one.`,
            done: activeKeysAtSetup > 0,
          },
        ]}
        slots={[
          {
            label: "Sitting now",
            says: "Every student on a paper across every class, and the ones who have left the window.",
          },
          {
            label: "Open flags",
            says: "Departures nobody has dealt with yet, and which sitting each belongs to.",
          },
          {
            label: "System health",
            says: "Whether the database, storage and live updates are actually reachable right now.",
          },
          {
            label: "Recently given",
            says: "The papers instructors have published, newest first, with how many sat each one.",
          },
        ]}
      />
    );
  }

  // --- recently given -------------------------------------------------------
  const sittingsPerExam = new Map<string, number>();
  for (const s of sessions ?? []) {
    sittingsPerExam.set(s.exam_id, (sittingsPerExam.get(s.exam_id) ?? 0) + 1);
  }

  const sectionName = new Map((sections ?? []).map((s) => [s.id, classLabel(s)]));
  const personName = new Map((users ?? []).map((u) => [u.id, u.full_name || u.email]));

  const recentExams = [...published]
    .sort(
      (a, b) =>
        new Date(b.published_at ?? b.created_at).getTime() -
        new Date(a.published_at ?? a.created_at).getTime(),
    )
    .slice(0, 4)
    .map((e) => {
      const ids = new Set<string>((e.exam_sections ?? []).map((t) => t.section_id));
      if (e.section_id) ids.add(e.section_id);
      const embed = Array.isArray(e.subjects) ? e.subjects[0] : e.subjects;
      return {
        ...e,
        state: windowOf(e),
        subject: embed?.name ?? null,
        classes: useClasses
          ? [...ids].map((id) => sectionName.get(id) ?? "unknown class").join(", ")
          : null,
        by: e.created_by_id ? (personName.get(e.created_by_id) ?? null) : null,
        sittings: sittingsPerExam.get(e.id) ?? 0,
      };
    });

  // --- needs a look ---------------------------------------------------------
  const sessionById = new Map((sessions ?? []).map((s) => [s.id, s]));
  const examTitle = new Map(allExams.map((e) => [e.id, e.title]));

  const flagsBySession = new Map<string, string[]>();
  for (const f of openFlags ?? []) {
    flagsBySession.set(f.session_id, [...(flagsBySession.get(f.session_id) ?? []), f.type]);
  }

  const concerns: { id: string; who: string; why: string }[] = [];

  for (const [sessionId, types] of flagsBySession) {
    const sitting = sessionById.get(sessionId);
    if (!sitting) continue;
    const kinds = [...new Set(types.map(describeFlag))].join(", ");
    const n = types.length;
    concerns.push({
      id: sessionId,
      who: personName.get(sitting.student_id) ?? "unknown student",
      why: `${n} open warning${n === 1 ? "" : "s"} on ${
        examTitle.get(sitting.exam_id) ?? "an exam"
      }: ${kinds}`,
    });
  }

  // An exam the system ended for someone is worth a look even once its flags
  // have been dealt with — that is the sitting somebody may need to redo.
  for (const s of sessions ?? []) {
    if (flagsBySession.has(s.id)) continue;
    if (!s.submitted_at || s.submitted_at < day) continue;
    // STRIKES is the only ending that accuses anybody. Time running out and
    // the window closing are the system working, not a student to look at.
    if (parseReason(s.submitted_reason) !== "STRIKES") continue;
    concerns.push({
      id: s.id,
      who: personName.get(s.student_id) ?? "unknown student",
      why: `Submitted by the system on ${
        examTitle.get(s.exam_id) ?? "an exam"
      } after the warnings ran out`,
    });
  }

  const needsALook = concerns.slice(0, 4);

  // --- platform -------------------------------------------------------------
  const lastBackup = backups?.[0];
  const backupStale =
    !lastBackup || now - new Date(lastBackup.started_at).getTime() > 48 * 3600_000;

  // One line per provider rather than per key. A school rotating a dozen free
  // keys made this card a column of near-identical rows, twice the height of
  // everything beside it; what an administrator needs from the overview is
  // whether generation will work, and which keys to go and fix if not.
  const keyGroups = [...new Set((keys ?? []).map((k) => k.provider))].map((provider) => {
    const own = (keys ?? []).filter((k) => k.provider === provider);
    const failing = own.filter((k) => k.status !== "ACTIVE" || k.last_error).length;
    return {
      provider,
      name: presetFor(provider)?.label ?? provider,
      total: own.length,
      working: own.length - failing,
      failing,
    };
  });

  // --- charts ---------------------------------------------------------------
  const sessionsByStudent = new Map<string, { status: string }[]>();
  for (const x of sessions ?? []) {
    sessionsByStudent.set(x.student_id, [
      ...(sessionsByStudent.get(x.student_id) ?? []),
      { status: x.status },
    ]);
  }

  const classRows = (sections ?? []).map((sec) => {
    const roll = new Set(enrolment.rollOf.get(sec.id) ?? []);
    const inClass = students.filter((s) => roll.has(s.id));
    let done = 0,
      taking = 0,
      notStarted = 0;
    for (const st of inClass) {
      const own = sessionsByStudent.get(st.id) ?? [];
      if (own.some((o) => o.status === "IN_PROGRESS")) taking++;
      else if (own.length > 0) done++;
      else notStarted++;
    }
    return { name: classLabel(sec), done, taking, notStarted };
  });

  const unassigned = students.filter(
    (s) => !(enrolment.classesOf.get(s.id) ?? []).length,
  ).length;
  if (unassigned > 0) {
    classRows.push({ name: "No class assigned", done: 0, taking: 0, notStarted: unassigned });
  }

  const instructorRows = (users ?? [])
    .filter((u) => u.role === "INSTRUCTOR" || u.role === "ADMIN")
    .map((u) => {
      const own = allExams.filter((e) => e.created_by_id === u.id);
      return {
        name: u.full_name || u.email,
        published: own.filter((e) => e.status === "PUBLISHED").length,
        drafts: own.filter((e) => e.status !== "PUBLISHED").length,
      };
    })
    .filter((r) => r.published + r.drafts > 0)
    .sort((a, b) => b.published + b.drafts - (a.published + a.drafts));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Overview"
        subtitle={`Everything sat, flagged and generated across ${
          settings?.institution_name ?? "Proctorly"
        }.`}
        // Making an exam is the sidebar's New exam button; what only an admin
        // does, and does often, is bring people in.
        action={<PrimaryAction href="/admin/accounts">Add people</PrimaryAction>}
      />

      {useClasses && unassigned > 0 ? (
        <div className="flex flex-wrap items-center gap-3 rounded-[14px] border border-amber-200 bg-amber-50 px-5 py-3.5">
          <p className="min-w-0 flex-1 text-sm text-amber-900">
            <strong className="font-semibold">
              {unassigned} student{unassigned === 1 ? " is" : "s are"} not in a class yet.
            </strong>{" "}
            Exams set for a class will not reach them until they are placed.
          </p>
          <CardLink href="/admin/accounts">Place them</CardLink>
        </div>
      ) : null}

      <Stats>
        <Stat
          label="Students"
          value={String(students.length)}
          note={
            useClasses
              ? `Across ${sections?.length ?? 0} class${sections?.length === 1 ? "" : "es"}`
              : "All students"
          }
        />
        <Stat
          label="Exams given"
          value={String(published.length)}
          note={`${openNow} open right now`}
        />
        <Stat
          label="Open flags"
          value={String((openFlags ?? []).length)}
          tone={(openFlags ?? []).length ? "warn" : "plain"}
          note={`On ${flaggedSittings} sitting${flaggedSittings === 1 ? "" : "s"}`}
        />
        <Stat
          label="Average score"
          value={average === null ? "—" : `${average}%`}
          note={`Pass mark ${passThreshold}%`}
        />
      </Stats>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <Card
            title="Recently given"
            flush
            action={<CardLink href="/admin/exams">All exams &amp; quizzes</CardLink>}
          >
            {recentExams.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-[13px]">
                  <thead className="text-[12.5px] text-gray-400">
                    <tr className="border-b border-gray-100">
                      <th className="px-5 py-2.5 font-medium">Exam</th>
                      {useClasses ? <th className="px-3 py-2.5 font-medium">Class</th> : null}
                      <th className="px-3 py-2.5 font-medium">Set by</th>
                      <th className="px-3 py-2.5 font-medium">Sat</th>
                      <th className="px-3 py-2.5 font-medium">Status</th>
                      <th className="px-5 py-2.5 font-medium">Published</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentExams.map((e) => (
                      <tr key={e.id} className="border-b border-gray-100 last:border-b-0">
                        <td className="px-5 py-2.5">
                          <span className="block text-sm font-medium text-gray-900">{e.title}</span>
                          {e.subject ? (
                            <span className="block text-[12.5px] text-gray-400">{e.subject}</span>
                          ) : null}
                        </td>
                        {useClasses ? (
                          <td className="px-3 py-2.5 text-gray-700">{e.classes || "—"}</td>
                        ) : null}
                        <td className="px-3 py-2.5 text-gray-700">{e.by ?? "—"}</td>
                        <td className="px-3 py-2.5 tabular-nums text-gray-900">{e.sittings}</td>
                        <td className="px-3 py-2.5">
                          {e.state === "open" ? (
                            <span className="inline-flex items-center gap-1.75 font-medium text-green-700">
                              <span aria-hidden className="h-1.75 w-1.75 rounded-full bg-current" />
                              Open
                            </span>
                          ) : e.state === "scheduled" ? (
                            <span className="font-medium text-amber-800">Scheduled</span>
                          ) : (
                            <span className="text-gray-500">Closed</span>
                          )}
                        </td>
                        <td className="px-5 py-2.5">
                          <RowWhen>{shortDate(e.published_at ?? e.created_at)}</RowWhen>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty>Nothing published yet.</Empty>
            )}
          </Card>

          <Card
            title="Needs a look"
            flush
            action={<CardLink href="/admin/students">Students &amp; risk</CardLink>}
          >
            {needsALook.length ? (
              needsALook.map((c) => (
                <ListRow key={c.id} title={c.who} detail={c.why}>
                  <Pill tone="warn">Review</Pill>
                </ListRow>
              ))
            ) : (
              <Empty>Nobody needs a look right now.</Empty>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <Card
            title="System health"
            flush
            action={<CardLink href="/admin/health">Details</CardLink>}
          >
            <FactRow label="Database">
              <Reachable ok={!usersError}>{usersError ? "Not reaching" : "Reachable"}</Reachable>
            </FactRow>
            <FactRow label="Storage">
              <Reachable ok={!storage.error}>
                {storage.error ? "Not reaching" : "Reachable"}
              </Reachable>
            </FactRow>
            <FactRow label="Live updates">
              <LiveStatus />
            </FactRow>
            <FactRow label="Last backup">
              {lastBackup ? (
                backupStale ? (
                  <Pill tone="warn">{new Date(lastBackup.started_at).toLocaleDateString()}</Pill>
                ) : (
                  <FactValue>{new Date(lastBackup.started_at).toLocaleString()}</FactValue>
                )
              ) : (
                <Pill tone="warn">Never</Pill>
              )}
            </FactRow>
          </Card>

          <Card
            title="AI provider keys"
            flush
            action={<CardLink href="/admin/keys">Manage</CardLink>}
          >
            {keyGroups.length ? (
              keyGroups.map((g) => (
                <div
                  key={g.provider}
                  className="flex min-h-11 items-center justify-between gap-3 border-b border-gray-100 px-5 py-2.5 last:border-b-0"
                >
                  <span className="min-w-0">
                    <span className="block text-[13.5px] text-gray-900">{g.name}</span>
                    <span className="block text-[12.5px] text-gray-400">
                      {g.total} key{g.total === 1 ? "" : "s"}
                      {g.failing ? `, ${g.failing} not working` : ""}
                    </span>
                  </span>
                  {g.failing === 0 ? (
                    <Pill tone="good" dot>
                      {g.total === 1 ? "Active" : "All active"}
                    </Pill>
                  ) : g.working ? (
                    <Pill tone="warn">
                      {g.working} of {g.total} working
                    </Pill>
                  ) : (
                    <Pill tone="bad">None working</Pill>
                  )}
                </div>
              ))
            ) : (
              <Empty>No keys stored. Question generation will fail until one is added.</Empty>
            )}
          </Card>

          <Card
            title="Settings in force"
            flush
            action={<CardLink href="/admin/settings">Change</CardLink>}
          >
            <FactRow label="Classes">
              <FactValue>{(settings?.classes_enabled ?? true) ? "On" : "Off"}</FactValue>
            </FactRow>
            <FactRow label="Students pick their section">
              <FactValue>{(settings?.allow_class_self_join ?? true) ? "On" : "Off"}</FactValue>
            </FactRow>
            <FactRow label="Pass mark">
              <FactValue>{passThreshold}%</FactValue>
            </FactRow>
          </Card>
        </div>
      </div>

      <div
        className={`grid grid-cols-[minmax(0,1fr)] items-start gap-5 ${
          useClasses ? "lg:grid-cols-[repeat(2,minmax(0,1fr))]" : ""
        }`}
      >
        {useClasses ? (
          <Card
            title="Where each class stands"
            hint="Every student, by whether they have finished, are sitting now, or have not started."
          >
            <ClassProgressChart rows={classRows} />
          </Card>
        ) : null}

        <Card title="Exams created" hint="By the instructor who made them.">
          <ExamsByInstructorChart rows={instructorRows} />
        </Card>
      </div>
    </div>
  );
}
