import Link from "next/link";
import {
  Check,
  FileText,
  KeyRound,
  Lock,
  Radio,
  ScrollText,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  Video,
} from "lucide-react";
import { ShieldMark } from "@/components/auth-shell";
import { MonitorPicture } from "@/components/product-picture";
import { Reveal } from "@/components/reveal";

/**
 * The one page somebody sees before they have an account.
 *
 * It wears the product's own look ("Instrument, refined": light paper, serif
 * titles, one teal accent) and opens on a picture of the product itself, the
 * live monitor, so the first screen after signing in is recognisably the same
 * place. Sections fade up as they scroll into view, one after another.
 *
 * The claims are the ones the system can actually keep, including the section
 * that says what it cannot do, given the same weight as the rest. A proctoring
 * tool that oversells itself is the one thing nobody can afford to buy.
 */

const FACTS: [string, string][] = [
  ["Under a second", "for a warning to reach the teacher's monitor"],
  ["One warning", "each time a student leaves, however they leave"],
  ["No answer key", "is ever sent to a student's browser"],
  ["Every sitting", "can be screen-recorded and replayed beside its warnings"],
];

const FEATURES = [
  {
    icon: Lock,
    title: "Lockdown mode",
    body: "The exam runs fullscreen. Switching tabs, leaving fullscreen or clicking away is caught and counted, and the paper is handed in when the warnings run out.",
  },
  {
    icon: Radio,
    title: "Live monitoring",
    body: "Each warning reaches the teacher's monitor while the exam is still running, with who, what and on which question, not in a report afterwards.",
  },
  {
    icon: Sparkles,
    title: "Questions from your own lessons",
    body: "Upload a PDF or Word file and get a draft question set from that material. Nothing reaches students until you have checked every item.",
  },
  {
    icon: Video,
    title: "Screen recording you can replay",
    body: "Turn it on and each sitting is recorded. Jump straight to the moment of any warning and see what actually happened.",
  },
  {
    icon: KeyRound,
    title: "Answer keys students cannot read",
    body: "Keys live where students have no access at all, so the paper is delivered to the browser without the answers coming with it.",
  },
  {
    icon: ScrollText,
    title: "A record that holds up",
    body: "Every warning is timed against the question it happened on, can be set aside but never erased, and the audit log cannot be rewritten.",
  },
];

const STEPS: [string, string][] = [
  ["Build the exam", "Write questions yourself, or draft them from a lesson file and check them over."],
  ["Hand it out", "Send it to a class, or share its link the way you would a form."],
  ["Watch it live", "See who is sitting, how far they are, and every warning as it happens."],
  ["Mark and review", "Scores, time taken and warnings, with a recording behind each one."],
];

const ROLES = [
  {
    icon: ShieldCheck,
    who: "Administrators",
    what: ["Accounts, classes and who sits what", "AI provider keys, kept encrypted", "System health, backups and an audit trail"],
  },
  {
    icon: Users,
    who: "Teachers",
    what: ["Exams written or drafted from lessons", "One-click protection: relaxed, standard, strict", "A live monitor, results and marking"],
  },
  {
    icon: UserRound,
    who: "Students",
    what: ["One clear question at a time", "Every warning explained, never a mystery", "Results with the pass mark beside them"],
  },
];

/**
 * Stamped at build rather than read from a clock during render: a footer year
 * that depends on when the page happens to re-render is a value that can
 * disagree with itself between two visitors on New Year's Eve.
 */
const YEAR = new Date().getFullYear();

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-sans text-[13px] font-semibold text-white">{title}</h2>
      <ul className="mt-4 flex flex-col gap-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-[13.5px] text-gray-300 hover:text-white">
        {children}
      </Link>
    </li>
  );
}

/** A faint dot grid, the texture used behind the product picture and the CTA. */
const DOTS_LIGHT = {
  backgroundImage: "radial-gradient(rgba(15,118,110,0.16) 1px, transparent 1px)",
  backgroundSize: "22px 22px",
};
const DOTS_DARK = {
  backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
  backgroundSize: "22px 22px",
};

export function Landing() {
  return (
    <main className="bg-gray-50 text-gray-900">
      {/* ------------------------------------------------------------ nav */}
      <header className="sticky top-0 z-40 border-b border-gray-200/70 bg-gray-50/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5 text-[16px] font-bold tracking-tight">
            <ShieldMark className="h-6 w-6" ground="light" />
            Proctorly
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-gray-600 md:flex">
            <a href="#features" className="hover:text-gray-900">Features</a>
            <a href="#how-it-runs" className="hover:text-gray-900">How it works</a>
            <a href="#roles" className="hover:text-gray-900">For each role</a>
          </nav>
          <div className="flex items-center gap-2.5 sm:gap-4">
            <Link href="/login" className="px-1 text-sm font-medium whitespace-nowrap text-gray-600 hover:text-gray-900">
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-9.5 items-center rounded-[10px] bg-teal-700 px-4 text-sm font-semibold whitespace-nowrap text-white hover:bg-teal-800"
            >
              Create account
            </Link>
          </div>
        </div>
      </header>

      {/* ----------------------------------------------------------- hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pt-14 pb-16 sm:pt-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10 lg:pb-24">
        <div>
          <p
            className="animate-page-in inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-[12.5px] font-semibold text-teal-800"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
            Lockdown, live monitoring and AI-drafted questions
          </p>
          <h1
            className="animate-page-in mt-5 max-w-[16ch] text-[42px] leading-[1.06] text-gray-900 sm:text-[56px]"
            style={{ animationDelay: "80ms" }}
          >
            Online exams that notice when something is wrong.
          </h1>
          <p
            className="animate-page-in mt-6 max-w-[52ch] text-[17px] leading-relaxed text-gray-600"
            style={{ animationDelay: "160ms" }}
          >
            Quiz tools collect answers. Proctorly watches the sitting itself, tells the teacher the
            moment something looks off, and keeps a record that stands up afterwards.
          </p>
          <div
            className="animate-page-in mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
            style={{ animationDelay: "240ms" }}
          >
            <Link
              href="/signup"
              className="inline-flex h-12 items-center justify-center rounded-[10px] bg-teal-700 px-6 text-[15px] font-semibold whitespace-nowrap text-white shadow-[0_10px_24px_-12px_rgba(15,118,110,0.7)] hover:bg-teal-800"
            >
              Create a student account
            </Link>
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center rounded-[10px] border border-gray-300 bg-white px-6 text-[15px] font-semibold whitespace-nowrap text-gray-900 hover:border-gray-500"
            >
              Sign in
            </Link>
          </div>
          <p className="animate-page-in mt-4 text-[13px] text-gray-500" style={{ animationDelay: "300ms" }}>
            Teachers and administrators are set up by an administrator.
          </p>
        </div>

        <div
          className="animate-page-in relative rounded-[24px] border border-teal-100 bg-teal-50/60 px-10 py-20 sm:px-14"
          style={{ ...DOTS_LIGHT, animationDelay: "200ms" }}
        >
          <MonitorPicture className="my-0" float />
        </div>
      </section>

      {/* ---------------------------------------------------------- facts */}
      <section className="border-y border-gray-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-px px-6 sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map(([big, small], i) => (
            <Reveal key={big} delay={i * 90} className="py-8 lg:px-6 lg:first:pl-0">
              <p className="font-serif text-[26px] leading-tight text-gray-900">{big}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{small}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------- features */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20 sm:py-28">
        <Reveal className="max-w-[46ch]">
          <p className="text-[13px] font-semibold text-teal-700">What it does</p>
          <h2 className="mt-2 text-[32px] leading-tight text-gray-900 sm:text-[42px]">
            Everything a fair exam needs, and nothing it does not.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 110} as="article">
              <div className="group h-full rounded-[18px] border border-gray-200 bg-white p-7 transition duration-300 ease-[var(--ease-flow)] hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-[0_18px_40px_-24px_rgba(15,118,110,0.45)]">
                <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-teal-50 text-teal-700 transition-colors duration-300 group-hover:bg-teal-700 group-hover:text-white">
                  <f.icon className="h-5.5 w-5.5" strokeWidth={1.8} aria-hidden />
                </span>
                <h3 className="mt-5 font-serif text-[19px] font-medium text-gray-900">{f.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-gray-600">{f.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* --------------------------------------------------- how it runs */}
      <section id="how-it-runs" className="scroll-mt-20 border-y border-gray-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <Reveal className="max-w-[46ch]">
            <p className="text-[13px] font-semibold text-teal-700">How it works</p>
            <h2 className="mt-2 text-[32px] leading-tight text-gray-900 sm:text-[42px]">
              From a blank paper to a marked one, in four steps.
            </h2>
          </Reveal>

          <ol className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {/* The line the steps sit on, drawn behind the numbers. */}
            <span aria-hidden className="absolute top-5 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-teal-200 via-teal-300 to-teal-200 lg:block" />
            {STEPS.map(([title, body], i) => (
              <Reveal key={title} as="li" delay={i * 120} className="relative">
                <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-teal-700 font-serif text-[16px] text-white ring-8 ring-white">
                  {i + 1}
                </span>
                <h3 className="mt-5 font-serif text-[19px] font-medium text-gray-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------------------------------------------------- roles */}
      <section id="roles" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20 sm:py-28">
        <Reveal className="max-w-[46ch]">
          <p className="text-[13px] font-semibold text-teal-700">For each role</p>
          <h2 className="mt-2 text-[32px] leading-tight text-gray-900 sm:text-[42px]">
            One system, three ways in.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {ROLES.map((r, i) => (
            <Reveal key={r.who} delay={i * 110}>
              <div className="h-full rounded-[18px] border border-gray-200 bg-white p-7">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-900 text-white">
                    <r.icon className="h-5 w-5" strokeWidth={1.8} aria-hidden />
                  </span>
                  <h3 className="font-serif text-[21px] font-medium text-gray-900">{r.who}</h3>
                </div>
                <ul className="mt-6 space-y-3">
                  {r.what.map((w) => (
                    <li key={w} className="flex gap-3 text-sm leading-relaxed text-gray-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" strokeWidth={2.4} aria-hidden />
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* --------------------------------------------------------- limits */}
      {/* Given the weight of a section rather than a footnote. A tool that */}
      {/* oversells what it catches is the one nobody can afford.           */}
      <section id="limits" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-20 sm:pb-28">
        <Reveal>
          <div className="grid gap-8 rounded-[18px] border border-gray-200 bg-white px-8 py-10 sm:px-12 lg:grid-cols-[minmax(0,22ch)_minmax(0,1fr)] lg:gap-16">
            <div className="flex items-start gap-3">
              <FileText className="mt-1.5 h-5 w-5 shrink-0 text-gray-400" aria-hidden />
              <h2 className="text-[28px] leading-tight text-gray-900">What it does not claim to do</h2>
            </div>
            <div className="space-y-4 text-[15px] leading-relaxed text-gray-700">
              <p>
                Lockdown mode works inside the browser, so it detects and escalates rather than
                physically prevents. A determined student with developer tools can interfere with it.
                There is no camera proctoring, and nothing here sees a second device or another person
                in the room.
              </p>
              <p>
                The protections that genuinely hold are on the server: row-level security, the
                separated answer key, and session state the student cannot forge.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ------------------------------------------------------------ CTA */}
      <section className="mx-auto max-w-6xl px-6 pb-20 sm:pb-28">
        <Reveal>
          <div
            className="relative overflow-hidden rounded-[24px] bg-gray-900 px-8 py-14 text-center sm:px-16 sm:py-20"
            style={DOTS_DARK}
          >
            <h2 className="mx-auto max-w-[20ch] text-[32px] leading-tight text-white sm:text-[44px]">
              Ready for the next exam?
            </h2>
            <p className="mx-auto mt-4 max-w-[48ch] text-[15px] leading-relaxed text-gray-300">
              Create your account, or sign in if your administrator has already set you up.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center justify-center rounded-[10px] bg-teal-600 px-6 text-[15px] font-semibold whitespace-nowrap text-white hover:bg-teal-500"
              >
                Create a student account
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center rounded-[10px] border border-white/25 px-6 text-[15px] font-semibold whitespace-nowrap text-white hover:border-white/60"
              >
                Sign in
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* --------------------------------------------------------- footer */}
      {/* Only destinations that exist. A column of Privacy / Terms / Docs  */}
      {/* links that 404 is worse than a short footer.                      */}
      <footer className="bg-gray-900 text-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:py-16">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))] lg:gap-12">
            <div>
              <span className="flex items-center gap-2.5 text-[16px] font-bold tracking-tight">
                <ShieldMark className="h-6 w-6" />
                Proctorly
              </span>
              <p className="mt-3.5 max-w-[42ch] text-[13.5px] leading-relaxed text-gray-300">
                Lockdown exams, live monitoring and question sets drafted from your own lesson files,
                with a record that holds up afterwards.
              </p>
            </div>

            <FooterColumn title="Get started">
              <FooterLink href="/signup">Create a student account</FooterLink>
              <FooterLink href="/login">Teacher sign in</FooterLink>
              <FooterLink href="/login">Administrator sign in</FooterLink>
            </FooterColumn>

            <FooterColumn title="What it does">
              <FooterLink href="#features">Features</FooterLink>
              <FooterLink href="#how-it-runs">How it works</FooterLink>
              <FooterLink href="#limits">What it does not claim</FooterLink>
            </FooterColumn>

            <FooterColumn title="Students">
              <li className="text-[13.5px] leading-relaxed text-gray-300">
                Your teacher sends you a link to each exam, or adds you to a class.
              </li>
              <li className="text-[13.5px] leading-relaxed text-gray-300">
                Exams run fullscreen. Leaving the window is recorded, and the paper is handed in when
                the warnings run out.
              </li>
            </FooterColumn>
          </div>

          <div className="mt-12 flex flex-col items-center gap-2 border-t border-white/12 pt-7 text-center">
            <p className="text-[12.5px] text-gray-400">&copy; {YEAR} Proctorly</p>
            <p className="text-[12.5px] text-gray-400">
              Detects and escalates in the browser; it does not physically prevent, and there is no
              camera proctoring.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
