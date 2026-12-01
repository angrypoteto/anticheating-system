import { screenRecordingSupported } from "@/lib/screen-recorder";

/**
 * What the device a student sits on can actually do, so a phone can sit a
 * paper set for a computer.
 *
 * Phones and tablets cannot share their screen, and an iPhone cannot put a page
 * fullscreen. An exam that asked for either used to be impossible to start on
 * one: the Start button waited for a screen share that could never come. Now
 * the exam asks for what the device can give and goes without the rest; every
 * other safeguard (leaving the page, switching apps, copy and paste, the hidden
 * field, extensions) still applies, and the teacher can see the sitting has no
 * recording.
 *
 * Judged by ability, not by the browser's name: a phone is a device whose only
 * way to point is a finger and that cannot hover. Touch-screen laptops have a
 * trackpad or mouse too, so they still count as computers and still record.
 */

/** A phone or tablet: touch is the only pointer, and nothing can hover. */
export function touchOnlyDevice(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return (
    window.matchMedia("(pointer: coarse)").matches &&
    !window.matchMedia("(any-hover: hover)").matches
  );
}

/** Can this device record its screen for the teacher? */
export function canRecordScreen(): boolean {
  // Some phone browsers expose screen sharing and then fail at it, so a
  // touch-only device is never asked, whatever it claims.
  return screenRecordingSupported() && !touchOnlyDevice();
}

/** Can this page go fullscreen? False on an iPhone, true on most others. */
export function canGoFullscreen(): boolean {
  return (
    typeof document !== "undefined" &&
    document.fullscreenEnabled === true &&
    typeof document.documentElement.requestFullscreen === "function"
  );
}
