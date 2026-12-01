import type { Metadata } from "next";
import { DM_Sans, Geist_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";

// Instrument, refined: a serif for page and card titles over a plain sans for
// everything else, the pairing Claude's own interface uses. Anthropic's fonts
// are not licensed for use, so these are the free Google stand-ins.
const sans = DM_Sans({
  variable: "--font-sans-app",
  subsets: ["latin"],
});

const display = Source_Serif_4({
  variable: "--font-display",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  /**
   * The tab says where you are, and whose product it is.
   *
   * Every page used to carry the same forty-character title, so six tabs open
   * on six different screens were six identical tabs — and the part that told
   * them apart was the part the browser truncates away first. The template
   * puts the page first, where a narrow tab still shows it, and keeps the
   * product name behind it for the tab that is wide enough.
   */
  title: {
    default: "Proctorly: anti-cheating exam system",
    template: "%s · Proctorly",
  },
  description:
    "Monitored online exams with lockdown mode, live proctoring and AI-assisted question generation.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${display.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
