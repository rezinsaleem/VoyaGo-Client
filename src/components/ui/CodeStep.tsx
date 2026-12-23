import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import Button from './Button';

const LENGTH = 4;
const RESEND_AFTER = 30;

interface Props {
  onVerify(code: string): Promise<void> | void;
  onResend(): Promise<void> | void;
}

/**
 * The emailed 4-digit code: one painted box per digit. Typing moves on,
 * Backspace moves back, and pasting the whole code fills every box.
 */
export default function CodeStep({ onVerify, onResend }: Props) {
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(''));
  const [timeLeft, setTimeLeft] = useState(RESEND_AFTER);
  const [busy, setBusy] = useState(false);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const verifyRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft]);

  useEffect(() => boxes.current[0]?.focus(), []);

  const fill = (next: string[]) => {
    setDigits(next);
    if (next.every(Boolean)) verifyRef.current?.focus();
  };

  const change = (index: number, raw: string) => {
    const value = raw.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = value;
    fill(next);
    if (value) boxes.current[index + 1]?.focus();
  };

  const keyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index]) boxes.current[index - 1]?.focus();
    if (e.key === 'ArrowLeft') boxes.current[index - 1]?.focus();
    if (e.key === 'ArrowRight') boxes.current[index + 1]?.focus();
  };

  const paste = (e: ClipboardEvent<HTMLInputElement>) => {
    const code = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH);
    if (!code) return;
    e.preventDefault();
    fill(Array.from({ length: LENGTH }, (_, i) => code[i] ?? ''));
  };

  const verify = async () => {
    setBusy(true);
    try {
      await onVerify(digits.join(''));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setDigits(Array(LENGTH).fill(''));
    setTimeLeft(RESEND_AFTER);
    boxes.current[0]?.focus();
    await onResend();
  };

  return (
    <div>
      <fieldset>
        <legend className="field-label mb-3">Code from your email</legend>
        <div className="grid grid-cols-4 gap-3">
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => (boxes.current[i] = el)}
              type="text"
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              aria-label={`Digit ${i + 1} of ${LENGTH}`}
              value={digit}
              onChange={(e) => change(i, e.target.value)}
              onKeyDown={(e) => keyDown(i, e)}
              onPaste={paste}
              onFocus={(e) => e.target.select()}
              className="figures letter aspect-square w-full border-[3px] border-tar bg-white text-center text-[2.75rem] leading-none text-enamel focus:bg-marigold/20"
            />
          ))}
        </div>
      </fieldset>
      <p className="mt-4 text-sm text-tar/75" aria-live="polite">
        {timeLeft > 0 ? (
          <>Didn’t get it? You can ask for a new code in {timeLeft}s.</>
        ) : (
          <button type="button" onClick={resend} className="font-semibold text-enamel underline">
            Send a new code
          </button>
        )}
      </p>
      <Button
        ref={verifyRef}
        id="verify-button"
        onClick={verify}
        paint="vermilion"
        className="mt-6 w-full"
        disabled={busy || !digits.every(Boolean)}
      >
        Verify
      </Button>
    </div>
  );
}
