"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { FileText, PlayCircle, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Progress } from "@/lib/grade-session";
import {
  allowRetake,
  extendSitting,
  forceSubmit,
  liveProgress,
  voidAllFlags,
  voidFlag,
  type MonitorState,
} from "./actions";

export type SessionRow = {
  id: string;
  student_id: string;
  status: string;
  started_at: string;
  submitted_at: string | null;
  score: number | null;
  /** While this is in the future, this student may answer a closed exam. */
  reopened_until: string | null;
  /** The question on the student's screen, 1-based; 0 while checking answers at the end. */
  current_question?: number | null;
};

export type FlagRow = {
  id: string;
  session_id: string;
  type: string;
  strike_number: number;
  occurred_at: string;
  resolution: string | null;
  question_id: string | null;
  /** What was seen, for flags that carry more than a type (an extension's id). */
  detail?: string | null;
};

/**
 * The questions a teacher actually asks of a class list, in the order they ask
 * them. "Needs attention" comes first because it is the whole reason for
 * watching: with fifty rows on screen, the four that need a look are not
 * findable by reading. "Not started" is the people the exam is for who have not
 * opened it, which no list of sittings can show.
 */
const FILTERS = [
  { id: "attention", label: "Needs attention" },
  { id: "in-progress", label: "In progress" },
  { id: "submitted", label: "Handed in" },
  { id: "not-started", label: "Not started" },
  { id: "all", label: "Everyone" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

const FLAG_LABELS: Record<string, string> = {
  TAB_SWITCH: "Switched tab",
  FULLSCREEN_EXIT: "Left fullscreen",
  WINDOW_BLUR: "Clicked away from the exam",
  HONEYPOT: "Filled in a hidden field",
  SCREEN_SHARE_ENDED: "Stopped sharing screen",
  EXTENSION_DETECTED: "A browser extension changed the page",
  SCREENSHOT: "Tried to take a screenshot",
};

const clockTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

const ago = (iso: string, now: number | null) => {
  if (now == null) return "";
  const minutes = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  return minutes < 1 ? "just now" : `${minutes} min ago`;
};

/**
 * The browser's clock, read on a timer rather than during render: reading it
 * while rendering is a side effect React may repeat. Null until the first tick.
 */
function useNow(everyMs = 30_000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, everyMs);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [everyMs]);
  return now;
}

/** Warnings that count toward the limit: open, and not an extension finding. */
const strikesOf = (flags: FlagRow[]) =>
  new Set(
    flags
      .filter((f) => f.resolution == null && f.type !== "EXTENSION_DETECTED")
      .map((f) => f.strike_number),
  ).size;

export function LiveMonitor({
  examId,
  initialSessions,
  initialFlags,
  studentNames,
  studentClasses,
  classOptions,
  questionLabels,
  initialProgress,
  askedCount,
  maxStrikes,
  notStarted = [],
  recordsScreens = false,
  recordedSessions = [],
}: {
  examId: string;
  initialSessions: SessionRow[];
  initialFlags: FlagRow[];
  studentNames: Record<string, string>;
  /** Section ids per student — only the classes this teacher may see. */
  studentClasses: Record<string, string[]>;
  /** Classes somebody sitting this exam is actually in. Empty when classes are off. */
  classOptions: { id: string; label: string }[];
  questionLabels: Record<string, string>;
  /** Answers per sitting and how many are right, so a row can say how it is going. */
  initialProgress: Record<string, Progress>;
  askedCount: number;
  /** Warnings allowed before the paper is handed in automatically. */
  maxStrikes: number;
  /** People the exam is for who have not opened it, when the page could work that out. */
  notStarted?: { id: string; name: string }[];
  /** The exam asks students to share their screen. */
  recordsScreens?: boolean;
  /** Sittings with at least one recording, whatever the exam asks now. */
  recordedSessions?: string[];
}) {
  const [sessions, setSessions] = useState(initialSessions);
  const [flags, setFlags] = useState(initialFlags);
  const [toast, setToast] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterId>("all");
  const [klass, setKlass] = useState("all");
  const [progress, setProgress] = useState(initialProgress);
  const [selected, setSelected] = useState<string | null>(null);
  const supabase = useRef(createClient());
  const now = useNow();

  useEffect(() => {
    const client = supabase.current;
    const known = new Set(initialSessions.map((s) => s.id));

    // Answers are not on the live stream, but a student moving to the next
    // question is — and the runner saves the answer before it moves. So a
    // sitting that changes is the cue to re-mark, gathered up so a class all
    // clicking Next at once is one request rather than forty.
    let progressTimer: ReturnType<typeof setTimeout> | null = null;
    const refreshProgress = () => {
      if (progressTimer) return;
      progressTimer = setTimeout(() => {
        progressTimer = null;
        liveProgress(examId).then(setProgress, () => {});
      }, 1500);
    };

    // RLS applies to Realtime too, so this only ever delivers rows for sessions
    // in this instructor's own sections.
    const channel = client
      .channel(`monitor:${examId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "flags" },
        (payload) => {
          const row = (payload.new ?? payload.old) as FlagRow;
          if (!row?.session_id || !known.has(row.session_id)) return;

          setFlags((prev) => {
            const rest = prev.filter((f) => f.id !== row.id);
            return payload.eventType === "DELETE" ? rest : [row, ...rest];
          });

          if (payload.eventType === "INSERT") {
            const who = studentNames[
              initialSessions.find((s) => s.id === row.session_id)?.student_id ?? ""
            ];
            setToast(`${who ?? "A student"}: ${(FLAG_LABELS[row.type] ?? row.type).toLowerCase()}`);
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "exam_sessions" },
        (payload) => {
          const row = payload.new as SessionRow;
          if (!row?.id) return;
          known.add(row.id);
          refreshProgress();
          setSessions((prev) => {
            const i = prev.findIndex((s) => s.id === row.id);
            if (i === -1) return [...prev, row];
            const copy = [...prev];
            copy[i] = { ...copy[i], ...row };
            return copy;
          });
        },
      )
      .subscribe((status) => {
        setConnected(status === "SUBSCRIBED");
        // Anything that happened while the socket was down never arrives as an
        // event, so reconcile against the database on every (re)connect rather
        // than trusting the stream to be gap-free.
        if (status === "SUBSCRIBED") void reconcile();
      });

    async function reconcile() {
      const { data: freshSessions } = await client
        .from("exam_sessions")
        .select("id, student_id, status, started_at, submitted_at, score, reopened_until, current_question")
        .eq("exam_id", examId)
        .order("started_at");
      if (!freshSessions) return;

      for (const s of freshSessions) known.add(s.id);
      setSessions(freshSessions as SessionRow[]);
      refreshProgress();

      const ids = freshSessions.map((s) => s.id);
      if (!ids.length) return;

      const { data: freshFlags } = await client
        .from("flags")
        .select("id, session_id, type, strike_number, occurred_at, resolution, question_id, detail")
        .in("session_id", ids)
        .order("occurred_at", { ascending: false });
      if (freshFlags) setFlags(freshFlags as FlagRow[]);
    }

    // A safety net under the live stream. Realtime can drop an event while the
    // socket is up — the speed drill caught one flag in fifty-six that never
    // arrived — and nothing reconnected to reconcile it, so the teacher simply
    // never saw that flag until they reloaded. Now anything the stream missed
    // turns up within fifteen seconds. Skipped while the tab is hidden, when
    // nobody is looking and a reconnect will reconcile anyway.
    const safetyNet = setInterval(() => {
      if (document.visibilityState === "visible") void reconcile();
    }, 15_000);

    return () => {
      clearInterval(safetyNet);
      if (progressTimer) clearTimeout(progressTimer);
      client.removeChannel(channel);
    };
  }, [examId, initialSessions, studentNames]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(id);
  }, [toast]);

  const flagsBySession = new Map<string, FlagRow[]>();
  for (const f of flags) {
    const list = flagsBySession.get(f.session_id) ?? [];
    list.push(f);
    flagsBySession.set(f.session_id, list);
  }

  // Matching on the email as well as the name: an account that has not been
  // given a name is shown by its address, and searching for what is on screen
  // has to find it.
  const needle = query.trim().toLowerCase();
  const openFlags = (id: string) =>
    (flagsBySession.get(id) ?? []).filter((f) => f.resolution == null).length;

  const inClass = (studentId: string) => {
    if (klass === "all") return true;
    const mine = studentClasses[studentId] ?? [];
    // Somebody reached this paper by its share link and is in no class of this
    // teacher's; "No class" is the only honest place to put them.
    return klass === "none" ? mine.length === 0 : mine.includes(klass);
  };

  // Who is on screen before the status filter narrows it further, so the counts
  // beside each filter describe the class being looked at rather than the whole
  // exam.
  const inScope = sessions.filter((s) => {
    const who = (studentNames[s.student_id] ?? s.student_id).toLowerCase();
    if (needle && !who.includes(needle)) return false;
    return inClass(s.student_id);
  });
  const waiting = notStarted.filter(
    (p) => (!needle || p.name.toLowerCase().includes(needle)) && inClass(p.id),
  );

  const counts: Record<FilterId, number> = {
    attention: inScope.filter((s) => openFlags(s.id) > 0).length,
    "in-progress": inScope.filter((s) => s.status === "IN_PROGRESS").length,
    submitted: inScope.filter((s) => s.status !== "IN_PROGRESS").length,
    "not-started": waiting.length,
    all: inScope.length,
  };

  const shown = inScope
    .filter((s) => {
      if (filter === "attention") return openFlags(s.id) > 0;
      if (filter === "in-progress") return s.status === "IN_PROGRESS";
      if (filter === "submitted") return s.status !== "IN_PROGRESS";
      if (filter === "not-started") return false;
      return true;
    })
    // Whoever needs a look rises to the top of every list.
    .sort((a, b) => Number(openFlags(b.id) > 0) - Number(openFlags(a.id) > 0));

  const unplaced = classOptions.length
    ? sessions.some((s) => (studentClasses[s.student_id] ?? []).length === 0)
    : false;

  const openFlagCount = flags.filter((f) => f.resolution == null).length;
  const chosen = sessions.find((s) => s.id === selected) ?? null;

  const classesOf = (studentId: string) =>
    (studentClasses[studentId] ?? [])
      .map((id) => classOptions.find((c) => c.id === id)?.label)
      .filter((l): l is string => Boolean(l));

  return (
    <div className="space-y-5">
      {toast ? (
        <div
          role="status"
          className="animate-pop-in fixed top-6 right-6 z-50 rounded-[10px] border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 shadow-lg"
        >
          {toast}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Show students" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const on = filter === f.id;
            const urgent = f.id === "attention" && counts.attention > 0;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(f.id)}
                className={`flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13.5px] whitespace-nowrap ${
                  on
                    ? urgent
                      ? "border-amber-600 bg-amber-50 font-semibold text-amber-900"
                      : "border-teal-700 bg-teal-50 font-semibold text-teal-900"
                    : urgent
                      ? "border-amber-300 bg-white font-medium text-amber-900 hover:bg-amber-50"
                      : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                }`}
              >
                {f.label}
                <span className="tabular-nums opacity-70">{counts[f.id]}</span>
              </button>
            );
          })}
        </div>
        <p className="flex items-center gap-2 text-[13px] text-gray-600">
          <span
            aria-hidden
            className={`h-2 w-2 rounded-full ${
              connected ? "bg-green-700 ring-3 ring-green-50" : "bg-gray-300 ring-3 ring-gray-100"
            }`}
          />
          {connected ? "Updates live" : "Connecting…"}
        </p>
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <section
          aria-label="Students"
          className="min-w-0 flex-[999_1_520px] overflow-hidden rounded-[14px] border border-gray-200 bg-white"
        >
          {sessions.length || notStarted.length ? (
            <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 px-5 py-3">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or email"
                aria-label="Search students"
                className="h-9 min-w-48 flex-1 rounded-[10px] border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none focus:border-teal-600 focus:ring-3 focus:ring-teal-600/12"
              />
              {classOptions.length ? (
                <select
                  value={klass}
                  onChange={(e) => setKlass(e.target.value)}
                  aria-label="Filter by class"
                  className="h-9 rounded-[10px] border border-gray-200 bg-white px-3 text-[13px] text-gray-700 outline-none focus:border-teal-600 focus:ring-3 focus:ring-teal-600/12"
                >
                  <option value="all">All classes</option>
                  {classOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                  {unplaced ? <option value="none">No class</option> : null}
                </select>
              ) : null}
              <ClearAllFlags examId={examId} open={openFlagCount} />
            </div>
          ) : null}

          {filter === "not-started" ? (
            waiting.length ? (
              <ul>
                {waiting.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-4 border-b border-gray-100 px-5 py-3 last:border-0"
                  >
                    <Link href={`/students/${p.id}`} className="font-medium text-gray-900 hover:underline">
                      {p.name}
                    </Link>
                    <span className="text-[13px] text-gray-500">Has not opened it</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-6 text-sm text-gray-500">
                {notStarted.length
                  ? "No one matches that."
                  : "Everyone this exam is for has opened it, or it goes to whoever has the link."}
              </p>
            )
          ) : shown.length ? (
            <ul>
              {shown.map((s) => (
                <StudentRow
                  key={s.id}
                  session={s}
                  name={studentNames[s.student_id] ?? s.student_id}
                  classes={classesOf(s.student_id)}
                  flags={flagsBySession.get(s.id) ?? []}
                  progress={progress[s.id]}
                  asked={askedCount}
                  maxStrikes={maxStrikes}
                  now={now}
                  selected={s.id === selected}
                  onSelect={() => setSelected(s.id)}
                />
              ))}
            </ul>
          ) : (
            <p className="p-6 text-sm text-gray-500">
              {sessions.length
                ? filter === "attention"
                  ? "Nobody needs a look right now."
                  : "No sitting matches that. Clear the search or pick another filter."
                : "No one has started this exam yet."}
            </p>
          )}
        </section>

        <aside
          aria-label={chosen ? studentNames[chosen.student_id] : "Student details"}
          className="min-w-0 flex-[1_1_340px] rounded-[14px] border border-gray-200 bg-white lg:sticky lg:top-6"
        >
          {chosen ? (
            <StudentPanel
              key={chosen.id}
              examId={examId}
              session={chosen}
              name={studentNames[chosen.student_id] ?? chosen.student_id}
              classes={classesOf(chosen.student_id)}
              flags={flagsBySession.get(chosen.id) ?? []}
              questionLabels={questionLabels}
              progress={progress[chosen.id]}
              asked={askedCount}
              maxStrikes={maxStrikes}
              now={now}
              recorded={recordedSessions.includes(chosen.id)}
              expectsRecording={recordsScreens}
              onClose={() => setSelected(null)}
            />
          ) : (
            <div className="px-5 py-10 text-center">
              <p className="text-[15px] font-medium text-gray-900">Pick a student</p>
              <p className="mx-auto mt-1 max-w-[30ch] text-sm text-gray-500">
                Their warnings, recording and what you can do about them open here.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

/** What a sitting amounts to right now: answered, right so far, and the score. */
function standing(session: SessionRow, progress: Progress | undefined, asked: number) {
  const live = session.status === "IN_PROGRESS";
  const total = progress?.total ?? asked;
  const answered = Math.min(progress?.answered ?? 0, total);
  const correct = progress?.correct ?? 0;
  // A handed-in paper shows its recorded score, which carries any teacher's
  // marks; an open one shows what it would score if handed in now.
  const score = live
    ? total
      ? Math.round((correct / total) * 10000) / 100 // as scorePercentage() rounds
      : null
    : session.score;
  return { live, total, answered, correct, score };
}

function StrikePill({ strikes, max }: { strikes: number; max: number }) {
  if (!strikes) return <span className="text-[13px] text-gray-400">None</span>;
  const near = strikes >= max - 1;
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold tabular-nums ${
        near ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"
      }`}
    >
      {strikes} of {max}
    </span>
  );
}

function StudentRow({
  session,
  name,
  classes,
  flags,
  progress,
  asked,
  maxStrikes,
  now,
  selected,
  onSelect,
}: {
  session: SessionRow;
  name: string;
  classes: string[];
  flags: FlagRow[];
  progress?: Progress;
  asked: number;
  maxStrikes: number;
  now: number | null;
  selected: boolean;
  onSelect: () => void;
}) {
  const { live, total, answered, correct, score } = standing(session, progress, asked);
  const position = session.current_question ?? null;
  const latest = flags.find((f) => f.resolution == null);

  // One line that says what is going on with this person, most telling first.
  const what = latest
    ? `${FLAG_LABELS[latest.type] ?? latest.type} ${ago(latest.occurred_at, now)}`.trim()
    : live
      ? position === 0
        ? "Checking answers"
        : position
          ? `On question ${position} of ${total}`
          : "Started"
      : session.status === "AUTO_SUBMITTED"
        ? "Handed in automatically"
        : "Handed in";

  return (
    <li className="border-b border-gray-100 last:border-0">
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={`grid w-full grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto_auto] items-center gap-4 px-5 py-3.5 text-left ${
          selected ? "bg-teal-50 shadow-[inset_3px_0_0_var(--color-teal-700)]" : "hover:bg-gray-50"
        }`}
      >
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold text-gray-900">{name}</span>
          <span className={`block truncate text-[12.5px] ${latest ? "text-amber-800" : "text-gray-500"}`}>
            {what}
            {classes.length ? <span className="text-gray-400">, {classes.join(", ")}</span> : null}
          </span>
        </span>

        <span className="min-w-0">
          {total ? (
            <>
              <span className="block text-[12.5px] tabular-nums text-gray-500">
                {answered} of {total} answered, {correct} right
              </span>
              <span aria-hidden className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-gray-100">
                <span
                  className={`block h-full rounded-full ${live ? "bg-gray-900" : "bg-gray-400"}`}
                  style={{ width: `${Math.round((answered / total) * 100)}%` }}
                />
              </span>
            </>
          ) : null}
        </span>

        <span className="w-16 text-right">
          <span
            className={`block text-[17px] leading-none font-semibold tabular-nums ${
              score == null ? "text-gray-300" : live ? "text-gray-500" : "text-gray-900"
            }`}
          >
            {score == null ? "—" : `${score}%`}
          </span>
          <span className="mt-1 block text-[11.5px] text-gray-400">{live ? "so far" : "score"}</span>
        </span>

        <span className="w-16 text-right">
          <StrikePill strikes={strikesOf(flags)} max={maxStrikes} />
        </span>
      </button>
    </li>
  );
}

function StudentPanel({
  examId,
  session,
  name,
  classes,
  flags,
  questionLabels,
  progress,
  asked,
  maxStrikes,
  now,
  recorded,
  expectsRecording,
  onClose,
}: {
  examId: string;
  session: SessionRow;
  name: string;
  classes: string[];
  flags: FlagRow[];
  questionLabels: Record<string, string>;
  progress?: Progress;
  asked: number;
  maxStrikes: number;
  now: number | null;
  /** There is (or will be) a screen recording to watch for this sitting. */
  recorded: boolean;
  /** The exam records screens, so a sitting without one is worth saying so. */
  expectsRecording: boolean;
  onClose: () => void;
}) {
  const [state, submit, pending] = useActionState<MonitorState, FormData>(forceSubmit, {});
  const [reopenState, reopen, reopening] = useActionState<MonitorState, FormData>(allowRetake, {});
  const [extendState, extend, extending] = useActionState<MonitorState, FormData>(extendSitting, {});
  const { live, total, answered, score } = standing(session, progress, asked);
  const said =
    extendState.error || extendState.success
      ? extendState
      : reopenState.error || reopenState.success
        ? reopenState
        : state;

  // An allowance that has run out is not one.
  const openUntil =
    session.reopened_until && now != null && new Date(session.reopened_until).getTime() > now
      ? new Date(session.reopened_until)
      : null;

  const button =
    "inline-flex h-9.5 flex-1 items-center justify-center rounded-[10px] border border-gray-200 bg-white px-3 text-[13.5px] font-semibold whitespace-nowrap text-gray-900 hover:border-gray-400 disabled:opacity-50";

  return (
    // Keyed by sitting in the parent, so each student slides in fresh.
    <div className="animate-slide-in flex flex-col">
      <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
        <div className="min-w-0">
          <h2 className="truncate text-[18px] text-gray-900">
            <Link href={`/students/${session.student_id}`} className="hover:underline">
              {name}
            </Link>
          </h2>
          <p className="text-[12.5px] text-gray-500">
            {[...classes, `started ${clockTime(session.started_at)}`].join(", ")}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <dl className="grid grid-cols-3 gap-3 border-b border-gray-100 px-5 py-4 text-center">
        <div>
          <dt className="text-[12px] text-gray-500">{live ? "Score so far" : "Score"}</dt>
          <dd className="text-[20px] font-semibold tabular-nums text-gray-900">
            {score == null ? "—" : `${score}%`}
          </dd>
        </div>
        <div>
          <dt className="text-[12px] text-gray-500">Answered</dt>
          <dd className="text-[20px] font-semibold tabular-nums text-gray-900">
            {answered}/{total}
          </dd>
        </div>
        <div>
          <dt className="text-[12px] text-gray-500">Warnings</dt>
          <dd className="pt-1.5">
            <StrikePill strikes={strikesOf(flags)} max={maxStrikes} />
          </dd>
        </div>
      </dl>

      <div className="flex gap-2 px-5 pt-4">
        <Link href={`/exams/${examId}/monitor/${session.id}`} className={button}>
          <FileText className="mr-1.5 h-4 w-4" aria-hidden />
          Answers
        </Link>
        {recorded ? (
          <Link href={`/exams/${examId}/monitor/${session.id}?view=recording`} className={button}>
            <PlayCircle className="mr-1.5 h-4 w-4" aria-hidden />
            Recording
          </Link>
        ) : expectsRecording ? (
          // The exam records screens, but this sitting has none: almost always
          // a phone or tablet, which cannot share a screen and so sits without.
          <span
            title="Nothing had been recorded when this page loaded. Phones and tablets cannot share their screen, so they sit without a recording. Reload to check again."
            className="inline-flex h-9.5 flex-1 items-center justify-center rounded-[10px] border border-dashed border-gray-300 px-3 text-[13px] font-medium whitespace-nowrap text-gray-500"
          >
            No recording (phone?)
          </span>
        ) : null}
      </div>

      <div className="px-5 pt-4 pb-2">
        <h3 className="text-[13px] font-semibold text-gray-500">What happened</h3>
        {flags.length ? (
          <ol className="mt-1">
            {flags.map((f) => (
              <FlagLine key={f.id} flag={f} examId={examId} questionLabels={questionLabels} />
            ))}
          </ol>
        ) : (
          <p className="py-3 text-sm text-gray-500">No warnings. Nothing to look at.</p>
        )}
      </div>

      <div className="mt-2 border-t border-gray-100 px-5 py-4">
        {live ? (
          <div className="flex flex-wrap gap-2">
            {/* Only worth offering while they are still in the paper: an
                allowance on a submitted sitting is an allowance to do nothing. */}
            <form action={extend} className="flex flex-1">
              <input type="hidden" name="sessionId" value={session.id} />
              <input type="hidden" name="examId" value={examId} />
              {openUntil ? (
                <button
                  type="submit"
                  name="end"
                  value="yes"
                  disabled={extending}
                  className={button}
                  title={`Can answer until ${clockTime(openUntil.toISOString())}`}
                >
                  {extending ? "…" : "Remove extra hour"}
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={extending}
                  className={button}
                  title="Lets this student answer even after the exam closes"
                >
                  {extending ? "…" : "Add an hour"}
                </button>
              )}
            </form>
            <form action={submit} className="flex flex-1">
              <input type="hidden" name="sessionId" value={session.id} />
              <input type="hidden" name="examId" value={examId} />
              <button
                type="submit"
                disabled={pending}
                className="inline-flex h-9.5 flex-1 items-center justify-center rounded-[10px] bg-gray-900 px-3 text-[13.5px] font-semibold whitespace-nowrap text-white hover:bg-gray-700 disabled:opacity-50"
              >
                {pending ? "…" : "Hand in paper"}
              </button>
            </form>
          </div>
        ) : (
          // A paper can end for reasons that are nobody's fault — a laptop that
          // died, a network that dropped. Without this the teacher had no
          // remedy at all: one sitting per student, and no way to undo it.
          <form action={reopen} className="flex">
            <input type="hidden" name="sessionId" value={session.id} />
            <input type="hidden" name="examId" value={examId} />
            <button
              type="submit"
              disabled={reopening}
              className={button}
              title="Reopens this sitting: answers kept, warnings cleared, clock restarted"
            >
              {reopening ? "…" : "Let them back in"}
            </button>
          </form>
        )}

        {said.error ? (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {said.error}
          </p>
        ) : null}
        {said.success ? (
          <p role="status" className="mt-2 text-sm text-green-700">
            {said.success}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function FlagLine({
  flag,
  examId,
  questionLabels,
}: {
  flag: FlagRow;
  examId: string;
  questionLabels: Record<string, string>;
}) {
  const [state, submit, pending] = useActionState<MonitorState, FormData>(voidFlag, {});
  const voided = flag.resolution === "VOIDED";
  const evidence = flag.type === "EXTENSION_DETECTED";

  return (
    <li className="flex items-start gap-3 border-t border-gray-100 py-2.5 text-sm first:border-0">
      <span className="w-16 shrink-0 pt-px text-[12.5px] tabular-nums text-gray-500">
        {clockTime(flag.occurred_at)}
      </span>
      <span className={`min-w-0 flex-1 ${voided ? "text-gray-400 line-through" : "text-gray-900"}`}>
        <span className="font-semibold">{FLAG_LABELS[flag.type] ?? flag.type}</span>
        <span className="block text-[12.5px] text-gray-500">
          {/* An extension finding is evidence, not a warning, so it has no number. */}
          {evidence ? "Noted only, not a warning" : `Warning ${flag.strike_number}`}
          {flag.question_id ? `, on ${questionLabels[flag.question_id] ?? "a question"}` : ""}
        </span>
        {flag.detail ? (
          <span className="block text-[12px] break-all text-gray-500">{flag.detail}</span>
        ) : null}
      </span>
      {voided ? (
        <span className="text-[12px] text-gray-400">Set aside</span>
      ) : (
        <form action={submit}>
          <input type="hidden" name="flagId" value={flag.id} />
          <input type="hidden" name="examId" value={examId} />
          <button
            type="submit"
            disabled={pending}
            className="text-[12.5px] font-semibold text-teal-700 hover:text-teal-800 disabled:opacity-50"
            title="The warning stays on record, crossed out, and stops counting"
          >
            {pending ? "…" : state.error ? "Retry" : "Set aside"}
          </button>
        </form>
      )}
    </li>
  );
}

/**
 * One button for the case where a whole class gets flagged at once — a
 * projector flicker, or everyone told to open a reference sheet. Clearing forty
 * of those one at a time is how a teacher learns to ignore flags entirely.
 */
function ClearAllFlags({ examId, open }: { examId: string; open: number }) {
  const [state, action, pending] = useActionState<MonitorState, FormData>(voidAllFlags, {});
  if (!open) return null;

  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="examId" value={examId} />
      <button
        type="submit"
        disabled={pending}
        className="h-9 rounded-[10px] border border-gray-200 px-3 text-[13px] font-medium whitespace-nowrap text-gray-700 hover:border-gray-400 disabled:opacity-50"
        title="Every open warning stays on record, crossed out, and stops counting"
      >
        {pending ? "Setting aside…" : `Set aside all (${open})`}
      </button>
      {state.error ? (
        <span role="alert" className="text-sm text-red-600">
          {state.error}
        </span>
      ) : null}
      {state.success ? (
        <span role="status" className="text-sm text-green-700">
          {state.success}
        </span>
      ) : null}
    </form>
  );
}
