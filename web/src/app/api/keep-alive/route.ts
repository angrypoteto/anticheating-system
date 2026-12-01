import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Keeps the Supabase project awake.
 *
 * On the free plan Supabase pauses a project after about a week with no
 * database activity, and a paused project takes the whole app down until
 * someone restores it from the dashboard. Vercel's scheduler calls this once a
 * day (see vercel.json), and it asks the database one small question.
 *
 * The GitHub health check used to be the only thing doing this, and GitHub
 * switches scheduled workflows off after 60 days without a commit. That
 * happened on 24 November 2026, silently, so this lives on Vercel, which has
 * no such rule. The health check still runs as a second line of defence.
 *
 * When CRON_SECRET is set in Vercel, Vercel sends it with every scheduled call
 * and anything without it is turned away. The query reads nothing private
 * either way: it counts exams and returns only whether that worked.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const started = Date.now();
  const { error } = await createAdminClient()
    .from("exams")
    .select("id", { count: "exact", head: true });

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 503 });
  }
  return NextResponse.json({ ok: true, ms: Date.now() - started, at: new Date().toISOString() });
}
