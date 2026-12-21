"use client";

import { useRef } from "react";

export function OtpInput({
  value,
  onChange,
  disabled = false,
}: {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? "");

  const updateDigit = (index: number, char: string) => {
    const clean = char.replace(/\D/g, "");
    if (!clean) {
      const next = digits.slice();
      next[index] = "";
      onChange(next.join(""));
      return;
    }

    const next = digits.slice();
    for (let k = 0; k < clean.length && index + k < 6; k++) {
      next[index + k] = clean[k];
    }
    onChange(next.join(""));
    const focusIdx = Math.min(5, index + clean.length);
    inputsRef.current[focusIdx]?.focus();
  };

  return (
    <div className="flex items-center justify-between gap-2" role="group" aria-label="6-digit verification code">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            inputsRef.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={6}
          disabled={disabled}
          value={digit}
          aria-label={`Digit ${i + 1}`}
          onChange={(e) => updateDigit(i, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !digits[i] && i > 0) {
              inputsRef.current[i - 1]?.focus();
            }
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
            if (pasted) {
              e.preventDefault();
              onChange(pasted);
              inputsRef.current[Math.min(5, pasted.length - 1)]?.focus();
            }
          }}
          className="w-11 h-12 sm:w-12 sm:h-14 text-center text-xl font-semibold tabular-nums rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1d4ed8] focus:border-[#1d4ed8] disabled:bg-slate-100"
        />
      ))}
    </div>
  );
}
