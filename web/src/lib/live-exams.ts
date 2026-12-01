import "server-only";

import { createClient } from "@/lib/supabase/server";

/**
 * How many exams someone is sitting right now, for the "live" badge on the
 * console's Exams link.
 *
 * Read through the caller's own session, so row-level security decides whose
 * exams count: a teacher sees their own, an admin sees all of them.
 *
 * A sitting stays IN_PROGRESS until it is handed in. A student who closes the
 * browser and never returns would keep an exam "live" forever, so only
 * sittings started in the last few hours count. That is longer than any timed
 * paper, and short enough that yesterday's abandoned sitting does not.
 */
const RECENT_HOURS = 6;

export async function liveExamCount(): Promise<number> {
  const supabase = await createClient();
  const since = new Date(Date.now() - RECENT_HOURS * 3600_000).toISOString();
  const { data } = await supabase
    .from("exam_sessions")
    .select("exam_id")
    .eq("status", "IN_PROGRESS")
    .gte("started_at", since)
    .limit(1000);
  return new Set((data ?? []).map((s) => s.exam_id)).size;
}
