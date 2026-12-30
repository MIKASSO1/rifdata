import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  MessageSquareText,
  ShieldCheck,
  User,
} from "lucide-react";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import {
  sendAccessRequest,
  validateAccessRequest,
  type AccessRequestData,
  type AccessRequestErrors,
} from "@/lib/accessRequest";
import { QUOTE_RECIPIENT } from "@/lib/quoteForm";

/**
 * Quality Portal entry page (route guard for /quality).
 *
 * There is intentionally NO password field and NO client-side OTP here:
 * anything checked in the browser can be read from the shipped bundle.
 * Authorized institutions request access with a corporate email; the
 * request is delivered to info@rifdata.com via EmailJS. Real enforcement
 * must happen server-side — see docs/QUALITY_ACCESS.md.
 */

const EMPTY_FORM: AccessRequestData = {
  name: "",
  company: "",
  email: "",
  note: "",
};

const TRUST_POINTS = [
  "Access limited to verified institutional partners",
  "Corporate email required — free providers are not accepted",
  "Requests reviewed within 2 business hours",
] as const;

const inputClass = (hasError: boolean) =>
  [
    "w-full h-12 rounded-xl border bg-white pl-11 pr-4 text-[15px] text-[#0a0e1a] placeholder:text-[#0a0e1a]/35",
    "outline-none transition-all focus:ring-4",
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
      : "border-[#0a0e1a]/15 hover:border-[#0a0e1a]/30 focus:border-[#001f3f]/60 focus:ring-[#001f3f]/10",
  ].join(" ");

const FieldError = ({ id, message }: { id: string; message?: string }) =>
  message ? (
    <p id={id} role="alert" className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-red-600">
      <AlertCircle size={13} className="shrink-0" aria-hidden />
      {message}
    </p>
  ) : null;

export const QualityGateway = () => {
  const [form, setForm] = useState<AccessRequestData>(EMPTY_FORM);
  const [errors, setErrors] = useState<AccessRequestErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const set = (key: keyof AccessRequestData) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
    setSubmitError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const validation = validateAccessRequest(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      await sendAccessRequest(form);
      setSubmitted(true);
    } catch {
      setSubmitError(
        "We couldn't send your request right now. Please try again, or email us directly at info@rifdata.com from your corporate address."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setSubmitError("");
    setSubmitted(false);
  };

  const firstName = form.name.trim().split(/\s+/)[0];

  return (
    <div className="min-h-screen bg-[#f5f1ea]">
      <Header />
      <main className="relative overflow-x-clip pt-24 pb-16 md:pt-32 md:pb-24">
        {/* Soft brand glow behind the card */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
          style={{
            background:
              "radial-gradient(720px 320px at 50% -60px, rgba(0,31,63,0.16), transparent 70%)",
          }}
        />

        <div className="container relative mx-auto w-full max-w-5xl px-4 sm:px-6">
          <div className="overflow-hidden rounded-[28px] bg-white shadow-[0_32px_80px_-24px_rgba(0,31,63,0.35)] ring-1 ring-[#0a0e1a]/10">
            <div className="grid lg:grid-cols-2">
              {/* ── Left: brand / context panel ── */}
              <section className="bg-gradient-hero relative flex flex-col p-7 text-white sm:p-10 lg:p-12">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
                    <Lock size={18} aria-hidden />
                  </span>
                  <div>
                    <p className="font-display text-[15px] font-bold leading-tight tracking-tight">
                      RifData Atlas
                    </p>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/55">
                      Quality Intelligence Portal
                    </p>
                  </div>
                </div>

                <div className="mt-10 lg:mt-14">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/50">
                    Restricted access
                  </p>
                  <h1 className="font-serif-display mt-4 text-3xl font-semibold leading-[1.12] tracking-[-0.01em] sm:text-4xl lg:text-[42px]">
                    Proprietary datasets,
                    <br />
                    <span className="italic text-white/60">verified access.</span>
                  </h1>
                  <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/70">
                    This portal contains confidential linguistic deliverables and
                    proprietary QA schemas. Access is reserved for authorized
                    partners and verified institutional clients.
                  </p>
                </div>

                <ul className="mt-8 space-y-3.5">
                  {TRUST_POINTS.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-sm text-white/80">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 ring-1 ring-emerald-300/30">
                        <ShieldCheck size={12} className="text-emerald-300" aria-hidden />
                      </span>
                      <span className="leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-auto pt-10 text-xs leading-relaxed text-white/40">
                  RifData Atlas · Proprietary Intelligence Portal
                  <br />
                  All access attempts are logged.
                </p>
              </section>

              {/* ── Right: request form / success ── */}
              <section className="p-7 sm:p-10 lg:p-12">
                {submitted ? (
                  <div className="flex h-full flex-col justify-center py-6 text-center sm:py-10">
                    <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 ring-1 ring-emerald-200">
                      <CheckCircle2 size={30} className="text-emerald-500" aria-hidden />
                    </span>
                    <h2 className="font-serif-display mt-6 text-[28px] font-semibold leading-tight text-[#0a0e1a]">
                      Request received{firstName ? `, ${firstName}` : ""}.
                    </h2>
                    <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-[#0a0e1a]/60">
                      Thank you. Our access team will review your request and
                      reply to{" "}
                      <span className="font-semibold text-[#0a0e1a]">{form.email.trim()}</span>{" "}
                      from a corporate address within 2 business hours.
                    </p>
                    <div className="mx-auto mt-6 w-full max-w-sm rounded-2xl border border-[#0a0e1a]/10 bg-[#f5f1ea]/70 px-5 py-4 text-left text-sm leading-relaxed text-[#0a0e1a]/65">
                      Please keep an eye on your corporate inbox — and your
                      spam folder. If you don’t hear from us, write to{" "}
                      <a
                        href={`mailto:${QUOTE_RECIPIENT}`}
                        className="font-semibold text-[#1d4ed8] underline-offset-4 hover:underline"
                      >
                        {QUOTE_RECIPIENT}
                      </a>
                      .
                    </div>
                    <div className="mt-8 flex flex-col items-center gap-3">
                      <Link
                        to="/"
                        className="inline-flex h-12 w-full max-w-sm items-center justify-center gap-2 rounded-xl bg-[#001f3f] text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(0,31,63,0.55)] transition-colors hover:bg-[#003366]"
                      >
                        Continue to website
                        <ArrowRight size={16} aria-hidden />
                      </Link>
                      <button
                        type="button"
                        onClick={resetForm}
                        className="text-sm font-medium text-[#0a0e1a]/55 underline-offset-4 transition-colors hover:text-[#0a0e1a] hover:underline"
                      >
                        Submit another request
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#001f3f]/55">
                      Institutional access
                    </p>
                    <h2 className="font-serif-display mt-3 text-[28px] font-semibold leading-tight text-[#0a0e1a] sm:text-[32px]">
                      Request access
                    </h2>
                    <p className="mt-3 text-[15px] leading-relaxed text-[#0a0e1a]/60">
                      New partner? Tell us who you are and we’ll provision your
                      institutional access to the Quality Portal.
                    </p>

                    {submitError && (
                      <div
                        role="alert"
                        className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700"
                      >
                        <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden />
                        {submitError}
                      </div>
                    )}

                    <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                      <div>
                        <label htmlFor="quality-name" className="mb-2 block text-sm font-medium text-[#0a0e1a]">
                          Full name <span className="text-red-500" aria-hidden>*</span>
                        </label>
                        <div className="relative">
                          <User size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0a0e1a]/35" aria-hidden />
                          <input
                            id="quality-name"
                            type="text"
                            value={form.name}
                            onChange={(e) => set("name")(e.target.value)}
                            placeholder="e.g. Sara Amrani"
                            autoComplete="name"
                            autoFocus
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={errors.name ? "quality-name-error" : undefined}
                            className={inputClass(Boolean(errors.name))}
                          />
                        </div>
                        <FieldError id="quality-name-error" message={errors.name} />
                      </div>

                      <div>
                        <label htmlFor="quality-company" className="mb-2 block text-sm font-medium text-[#0a0e1a]">
                          Company / institution <span className="text-red-500" aria-hidden>*</span>
                        </label>
                        <div className="relative">
                          <Building2 size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0a0e1a]/35" aria-hidden />
                          <input
                            id="quality-company"
                            type="text"
                            value={form.company}
                            onChange={(e) => set("company")(e.target.value)}
                            placeholder="e.g. Acme Research Labs"
                            autoComplete="organization"
                            aria-invalid={Boolean(errors.company)}
                            aria-describedby={errors.company ? "quality-company-error" : undefined}
                            className={inputClass(Boolean(errors.company))}
                          />
                        </div>
                        <FieldError id="quality-company-error" message={errors.company} />
                      </div>

                      <div>
                        <label htmlFor="quality-email" className="mb-2 block text-sm font-medium text-[#0a0e1a]">
                          Corporate email <span className="text-red-500" aria-hidden>*</span>
                        </label>
                        <div className="relative">
                          <Mail size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0a0e1a]/35" aria-hidden />
                          <input
                            id="quality-email"
                            type="email"
                            value={form.email}
                            onChange={(e) => set("email")(e.target.value)}
                            placeholder="name@company.com"
                            autoComplete="email"
                            inputMode="email"
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={
                              errors.email ? "quality-email-error" : "quality-email-hint"
                            }
                            className={inputClass(Boolean(errors.email))}
                          />
                        </div>
                        {!errors.email && (
                          <p id="quality-email-hint" className="mt-1.5 text-[13px] text-[#0a0e1a]/45">
                            Free providers (Gmail, Yahoo…) are not accepted.
                          </p>
                        )}
                        <FieldError id="quality-email-error" message={errors.email} />
                      </div>

                      <div>
                        <label htmlFor="quality-note" className="mb-2 block text-sm font-medium text-[#0a0e1a]">
                          What will you use the portal for?{" "}
                          <span className="font-normal text-[#0a0e1a]/45">(optional)</span>
                        </label>
                        <div className="relative">
                          <MessageSquareText size={17} className="pointer-events-none absolute left-3.5 top-3.5 text-[#0a0e1a]/35" aria-hidden />
                          <textarea
                            id="quality-note"
                            value={form.note}
                            onChange={(e) => set("note")(e.target.value)}
                            placeholder="Briefly describe your project or evaluation…"
                            rows={3}
                            className="w-full resize-none rounded-xl border border-[#0a0e1a]/15 bg-white py-3 pl-11 pr-4 text-[15px] text-[#0a0e1a] placeholder:text-[#0a0e1a]/35 outline-none transition-all hover:border-[#0a0e1a]/30 focus:border-[#001f3f]/60 focus:ring-4 focus:ring-[#001f3f]/10"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#001f3f] text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(0,31,63,0.55)] transition-all hover:bg-[#003366] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submitting ? (
                          <>
                            <Loader2 size={17} className="animate-spin" aria-hidden />
                            Sending…
                          </>
                        ) : (
                          <>
                            Request access
                            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
                          </>
                        )}
                      </button>
                    </form>

                    <div className="mt-7 border-t border-[#0a0e1a]/10 pt-5 text-center">
                      <p className="text-sm text-[#0a0e1a]/55">
                        Already authorized?{" "}
                        <a
                          href={`mailto:${QUOTE_RECIPIENT}?subject=${encodeURIComponent("Quality Portal — authorized access provisioning")}`}
                          className="font-semibold text-[#1d4ed8] underline-offset-4 hover:underline"
                        >
                          Contact {QUOTE_RECIPIENT}
                        </a>
                      </p>
                      <Link
                        to="/"
                        className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#0a0e1a]/55 underline-offset-4 transition-colors hover:text-[#0a0e1a] hover:underline"
                      >
                        <ArrowLeft size={14} aria-hidden />
                        Back to the public website
                      </Link>
                    </div>
                  </>
                )}
              </section>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-[#0a0e1a]/45">
            RifData Atlas · Proprietary Intelligence Portal · All access attempts are logged.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};
