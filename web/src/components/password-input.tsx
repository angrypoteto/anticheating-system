"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/**
 * A password (or secret) field with an eye to show what was typed.
 *
 * A mistyped password is the most common reason a sign-in fails, and with
 * nothing but dots there is no way to see the mistake. The eye shows the text
 * while it is on; the field goes back to dots whenever the eye is pressed
 * again. Takes every prop a normal <input> does, and its own `type` is ignored.
 *
 * The field's top margin (mt-…) is moved to the wrapper so the eye stays
 * centred on the box itself rather than on the box plus the gap above it.
 */
export function PasswordInput({
  className = "",
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [shown, setShown] = useState(false);
  const margin = className.match(/(?:^|\s)(mt-\S+)/)?.[1] ?? "";
  const inputClass = className.replace(margin, "").trim();

  return (
    <div className={`relative ${margin}`}>
      <input {...props} type={shown ? "text" : "password"} className={`${inputClass} pr-11`} />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
        title={shown ? "Hide" : "Show"}
        className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900"
      >
        {shown ? (
          <EyeOff className="h-4.5 w-4.5" aria-hidden />
        ) : (
          <Eye className="h-4.5 w-4.5" aria-hidden />
        )}
      </button>
    </div>
  );
}
