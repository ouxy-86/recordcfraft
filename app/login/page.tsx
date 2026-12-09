"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, AudioLines, Mail, User } from "lucide-react";
import { Button, Spinner } from "@/components/ui/button";
import { fill, useLocale } from "@/lib/i18n/locale-provider";
import { PreferencesMenu } from "@/components/preferences-menu";

type Stage = "email" | "code" | "name";

const STEPS: Record<Stage, number> = { email: 1, code: 2, name: 3 };

export default function LoginPage() {
  const { t } = useLocale();
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("email");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [otpError, setOtpError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [seconds, setSeconds] = useState(42);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (stage !== "code" || seconds <= 0) return;
    const t = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [stage, seconds]);

  useEffect(() => {
    if (stage === "name") nameRef.current?.focus();
  }, [stage]);

  function nextPath() {
    if (typeof window === "undefined") return "/dashboard";
    const target = new URLSearchParams(window.location.search).get("next");
    return target && target.startsWith("/dashboard") ? target : "/dashboard";
  }

  function submitEmail(e: React.FormEvent) {
    e.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
    if (!valid) {
      setEmailError(t.login.invalidEmail);
      return;
    }
    setEmailError(null);
    setSending(true);
    // Demo lokal: tidak ada email yang dikirim.
    setTimeout(() => {
      setSending(false);
      setStage("code");
      setSeconds(42);
      setTimeout(() => inputs.current[0]?.focus(), 60);
    }, 450);
  }

  function submitCode(e: React.FormEvent) {
    e.preventDefault();
    if (otp.join("").length !== 6) {
      setOtpError(t.login.invalidCode);
      return;
    }
    setOtpError(null);
    setStage("name");
  }

  async function submitName(e: React.FormEvent) {
    e.preventDefault();
    const clean = name.trim().replace(/\s+/g, " ");
    if (clean.length < 2) {
      setNameError(t.login.invalidName);
      return;
    }
    setNameError(null);
    setVerifying(true);
    try {
      const res = await fetch("/api/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: otp.join(""), name: clean }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setNameError(data.error ?? t.login.loginFailed);
        setVerifying(false);
        return;
      }
      router.replace(nextPath());
      router.refresh();
    } catch {
      setNameError(t.login.serverUnreachable);
      setVerifying(false);
    }
  }

  function setDigit(index: number, value: string) {
    const digits = value.replace(/\D/g, "");
    if (!digits) {
      const next = [...otp];
      next[index] = "";
      setOtp(next);
      return;
    }
    const next = [...otp];
    digits.split("").forEach((d, i) => {
      if (index + i < 6) next[index + i] = d;
    });
    setOtp(next);
    inputs.current[Math.min(index + digits.length, 5)]?.focus();
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-background px-5 py-12">
      <span aria-hidden className="grid-field absolute inset-x-0 top-0 -z-10 h-[420px]" />

      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <PreferencesMenu placement="down" />
      </div>

      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex items-center justify-center gap-2">
          <span className="grid size-7 place-items-center rounded-[7px] bg-primary text-primary-foreground">
            <AudioLines className="size-4" aria-hidden />
          </span>
          <span className="text-[19px] font-semibold tracking-[-0.03em]">recordcfraft</span>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6 shadow-soft sm:p-8">
          <div className="mb-5 flex items-center gap-1.5" aria-hidden>
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                className={`h-[3px] flex-1 rounded-full ${
                  STEPS[stage] >= n ? "bg-accent" : "bg-border"
                }`}
              />
            ))}
          </div>

          {stage === "email" && (
            <form onSubmit={submitEmail} noValidate>
              <h1 className="text-[22px] font-medium leading-tight tracking-[-0.025em] text-ink">
                {t.login.emailStageTitle}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {t.login.emailStageHint}
              </p>

              <div className="mt-6">
                <label htmlFor="email" className="text-sm font-medium">
                  {t.login.emailLabel}
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <input
                    id="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder={t.login.emailPlaceholder}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    aria-invalid={!!emailError}
                    aria-describedby={emailError ? "email-error" : undefined}
                    className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground/70"
                  />
                </div>
                {emailError && (
                  <p id="email-error" className="mt-1.5 text-[13px] text-danger">
                    {emailError}
                  </p>
                )}
              </div>

              <Button type="submit" size="lg" className="mt-5 w-full" disabled={sending}>
                {sending ? (
                  <>
                    <Spinner /> {t.login.sending}
                  </>
                ) : (
                  <>
                    {t.login.sendLink} <ArrowRight className="size-4" aria-hidden />
                  </>
                )}
              </Button>

              <p className="mt-4 rounded-md border border-accent/25 bg-accent-soft/60 px-3 py-2 text-[12px] leading-relaxed text-ink/80">
                {t.login.demoNote}
              </p>
            </form>
          )}

          {stage === "code" && (
            <form onSubmit={submitCode} noValidate>
              <h1 className="text-[22px] font-medium leading-tight tracking-[-0.025em] text-ink">
                {t.login.codeStageTitle}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {fill(t.login.codeStageHint, { email })}
              </p>

              <button
                type="button"
                onClick={() => {
                  setStage("email");
                  setOtp(Array(6).fill(""));
                  setOtpError(null);
                }}
                className="mt-1 inline-flex items-center gap-1 text-[13px] font-medium text-accent underline-offset-4 hover:underline"
              >
                <ArrowLeft className="size-3" aria-hidden /> {t.login.changeEmail}
              </button>

              <fieldset className="mt-6">
                <legend className="text-sm font-medium">{t.login.codeLabel}</legend>
                <div className="mt-2 flex gap-2">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        inputs.current[i] = el;
                      }}
                      value={digit}
                      onChange={(e) => setDigit(i, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Backspace" && !otp[i] && i > 0) {
                          inputs.current[i - 1]?.focus();
                        }
                      }}
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      aria-label={fill(t.login.digit, { index: i + 1 })}
                      maxLength={6}
                      className="tabular h-11 w-full rounded-md border border-border bg-background text-center text-base"
                    />
                  ))}
                </div>
              </fieldset>

              {otpError && (
                <p role="alert" className="mt-2 text-[13px] text-danger">
                  {otpError}
                </p>
              )}

              <Button type="submit" size="lg" className="mt-5 w-full">
                {t.login.continue}
              </Button>

              <p className="mt-4 flex items-center justify-between text-[12px] text-muted-foreground">
                <span>{t.login.demoHint}</span>
                {seconds > 0 ? (
                  <span className="tabular">{String(seconds).padStart(2, "0")}s</span>
                ) : (
                  <button
                    type="button"
                    className="font-medium text-accent underline-offset-4 hover:underline"
                    onClick={() => setSeconds(42)}
                  >
                    {t.login.resend}
                  </button>
                )}
              </p>
            </form>
          )}

          {stage === "name" && (
            <form onSubmit={submitName} noValidate>
              <h1 className="text-[22px] font-medium leading-tight tracking-[-0.025em] text-ink">
                {t.login.nameStageTitle}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {t.login.nameStageHint}
              </p>

              <div className="mt-6">
                <label htmlFor="name" className="text-sm font-medium">
                  {t.login.nameLabel}
                </label>
                <div className="relative mt-1.5">
                  <User
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <input
                    id="name"
                    ref={nameRef}
                    type="text"
                    autoComplete="name"
                    placeholder={t.login.namePlaceholder}
                    maxLength={40}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (nameError) setNameError(null);
                    }}
                    aria-invalid={!!nameError}
                    aria-describedby={nameError ? "name-error" : "name-hint"}
                    className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground/70"
                  />
                </div>
                {nameError ? (
                  <p id="name-error" role="alert" className="mt-1.5 text-[13px] text-danger">
                    {nameError}
                  </p>
                ) : (
                  <p id="name-hint" className="mt-1.5 text-[12px] text-muted-foreground">
                    {fill(t.login.nameHint, { name: name.trim() || "Andi" })}
                  </p>
                )}
              </div>

              <Button type="submit" size="lg" className="mt-5 w-full" disabled={verifying}>
                {verifying ? (
                  <>
                    <Spinner /> {t.login.creatingWorkspace}
                  </>
                ) : (
                  t.login.enterWorkspace
                )}
              </Button>

              <button
                type="button"
                onClick={() => setStage("code")}
                className="mt-4 inline-flex items-center gap-1 text-[12px] font-medium text-muted-foreground underline-offset-4 hover:text-ink hover:underline"
              >
                <ArrowLeft className="size-3" aria-hidden /> {t.login.backToCode}
              </button>
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-[12px] text-muted-foreground">
          <Link href="/" className="underline-offset-4 hover:underline">
            {t.common.backToHome}
          </Link>
        </p>
      </div>
    </main>
  );
}
