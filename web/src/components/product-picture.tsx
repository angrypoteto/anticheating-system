/**
 * A picture of the product, drawn in the product's own pieces: the live
 * monitor during an exam, a warning arriving, and the clock. Built from markup
 * rather than a screenshot so it always matches the app as it looks today and
 * stays sharp on any screen; the people in it are made up.
 *
 * Decoration for sighted visitors, so it is hidden from screen readers; the
 * headline beside it already says what the product does.
 */
export function MonitorPicture({ className = "my-8", float = false }: { className?: string; float?: boolean }) {
  const rows = [
    { name: "Paolo Garcia", note: "Switched tab, just now", done: 56, score: "77%", warn: "2 of 3", tone: "bg-red-50 text-red-700" },
    { name: "Trisha Lim", note: "On question 9 of 25", done: 36, score: "75%", warn: "1 of 3", tone: "bg-amber-50 text-amber-800" },
    { name: "Miguel Cruz", note: "On question 18 of 25", done: 72, score: "89%", warn: "None", tone: "text-gray-400" },
    { name: "Andrea Santos", note: "Handed in", done: 100, score: "92%", warn: "None", tone: "text-gray-400" },
  ];

  return (
    <div aria-hidden className={`relative mx-auto w-full max-w-[460px] select-none ${className}`}>
      {/* The monitor */}
      <div className="animate-pop-in overflow-hidden rounded-[14px] bg-white text-gray-900 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <div>
            <p className="font-serif text-[15px] font-medium">Midterm, live</p>
            <p className="text-[11.5px] text-gray-500">23 sitting, 12 handed in</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2 py-0.5 text-[11.5px] font-semibold text-green-700">
            <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
            Live
          </span>
        </div>
        <div className="flex gap-1.5 border-b border-gray-100 px-4 py-2.5">
          <span className="rounded-full border border-amber-500 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
            Needs attention 2
          </span>
          <span className="rounded-full border border-gray-200 px-2.5 py-0.5 text-[11px] text-gray-600">In progress 23</span>
          <span className="rounded-full border border-gray-200 px-2.5 py-0.5 text-[11px] text-gray-600">Handed in 12</span>
        </div>
        {rows.map((r, i) => (
          <div
            key={r.name}
            className={`grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto_auto] items-center gap-3 px-4 py-2.5 ${
              i === 0 ? "bg-teal-50 shadow-[inset_3px_0_0_var(--color-teal-700)]" : "border-t border-gray-100"
            }`}
          >
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-semibold">{r.name}</span>
              <span className={`block truncate text-[11px] ${i === 0 ? "text-amber-800" : "text-gray-500"}`}>{r.note}</span>
            </span>
            <span className="h-1.5 overflow-hidden rounded-full bg-gray-100">
              <span className="block h-full rounded-full bg-gray-900" style={{ width: `${r.done}%` }} />
            </span>
            <span className="w-9 text-right text-[12.5px] font-semibold tabular-nums">{r.score}</span>
            <span className={`w-12 rounded-full px-1.5 py-0.5 text-center text-[10.5px] font-semibold ${r.tone}`}>
              {r.warn}
            </span>
          </div>
        ))}
      </div>

      {/* A warning arriving */}
      <div
        className={`${float ? "animate-float" : "animate-pop-in"} absolute -top-12 -right-8 flex items-center gap-2.5 rounded-[12px] border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-amber-900 shadow-[0_18px_36px_-14px_rgba(0,0,0,0.55)]`}
        style={{ animationDelay: float ? "0ms" : "180ms" }}
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 shrink-0 text-amber-700">
          <path d="M10.6 3.9 2.9 17.4A1.6 1.6 0 0 0 4.3 19.8h15.4a1.6 1.6 0 0 0 1.4-2.4L13.4 3.9a1.6 1.6 0 0 0-2.8 0Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M12 8.5v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="17" r="1.15" fill="currentColor" />
        </svg>
        <span>
          <span className="block text-[12px] font-semibold">Paolo Garcia</span>
          <span className="block text-[11px] text-amber-800">switched tab, warning 2 of 3</span>
        </span>
      </div>

      {/* The clock */}
      <div
        className={`${float ? "animate-float" : "animate-pop-in"} absolute -bottom-13 -left-10 rounded-[12px] bg-gray-800 px-4 py-2.5 shadow-[0_18px_36px_-14px_rgba(0,0,0,0.6)] ring-1 ring-white/10`}
        style={{ animationDelay: float ? "-3s" : "320ms" }}
      >
        <span className="block text-[10.5px] font-medium text-gray-400">Time left</span>
        <span className="block font-serif text-[22px] leading-tight text-white tabular-nums">38:12</span>
      </div>
    </div>
  );
}
