import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Send,
  ShieldCheck,
  User,
} from "lucide-react";
import {
  grantQualityAccess,
  sendAccessRequest,
  validateAccessRequest,
  type AccessRequestData,
  type AccessRequestErrors,
} from "@/lib/accessRequest";
import { QUOTE_RECIPIENT } from "@/lib/quoteForm";

/**
 * Site entry gate — restored as it was before: a modal covering the whole
 * site on load, with two options (direct access key / access request).
 *
 * Security note: unlike the original version, there is NO password
 * hardcoded in this file and NO client-side OTP. The access key is
 * verified by the server (`POST /api/verify-access`, to be implemented
 * on Vercel — see docs/QUALITY_ACCESS.md), and the request form is
 * delivered to info@rifdata.com via EmailJS.
 */

type View = "gate" | "submitted";
type AccessKeyResult = "ok" | "invalid" | "unavailable";

interface Props {
  onClose: () => void;
  redirectTo?: string | null;
}

const EMPTY_FORM: AccessRequestData = {
  name: "",
  company: "",
  email: "",
  note: "",
};

/** Asks the server to verify an issued access key. Never compares locally. */
const verifyAccessKey = async (password: string): Promise<AccessKeyResult> => {
  try {
    const response = await fetch("/api/verify-access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (response.status === 401 || response.status === 403) return "invalid";
    if (!response.ok) return "unavailable";
    const data: { ok?: unknown } | null = await response.json().catch(() => null);
    return data?.ok === true ? "ok" : "invalid";
  } catch {
    return "unavailable";
  }
};

const fieldClass = (hasError: boolean) =>
  [
    "w-full h-11 rounded-xl border bg-[#f5f1ea]/70 pl-9 pr-3.5 text-sm text-[#0a0e1a]",
    "placeholder:text-[#0a0e1a]/35 outline-none transition-all focus:ring-4",
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
      : "border-[#0a0e1a]/12 hover:border-[#0a0e1a]/30 focus:border-[#001f3f]/60 focus:ring-[#001f3f]/10",
  ].join(" ");

const FieldError = ({ id, message }: { id: string; message?: string }) =>
  message ? (
    <p id={id} role="alert" className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-red-600">
      <AlertCircle size={12} className="shrink-0" aria-hidden />
      {message}
    </p>
  ) : null;

export function QualityGatewayModal({ onClose, redirectTo = "/quality" }: Props) {
  const navigate = useNavigate();
  const [view, setView] = useState<View>("gate");

  // ── Option A: direct access key ──
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwShake, setPwShake] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  // ── Option B: institutional access request ──
  const [form, setForm] = useState<AccessRequestData>(EMPTY_FORM);
  const [errors, setErrors] = useState<AccessRequestErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Freeze page scroll while the gate is open. Lock html AND body: hiding
  // body alone does not always suppress the window scrollbar (the global
  // `overflow-x: clip` on html can block propagation in some browsers),
  // which left a visible-but-dead scrollbar on the window edge.
  useEffect(() => {
    const doc = document.documentElement;
    const prevDocOverflow = doc.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    doc.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    doc.classList.add("site-entry-open");
    return () => {
      doc.style.overflow = prevDocOverflow;
      document.body.style.overflow = prevBodyOverflow;
      doc.classList.remove("site-entry-open");
    };
  }, []);

  const authorize = () => {
    onClose();
    if (redirectTo) navigate(redirectTo);
  };

  const setField = (key: keyof AccessRequestData) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
    setSubmitError("");
  };

  const handleAccessKeySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwLoading || !password.trim()) return;

    setPwLoading(true);
    setPwError("");
    const result = await verifyAccessKey(password);
    setPwLoading(false);

    if (result === "ok") {
      // Server-verified key also unlocks the /quality route guard.
      grantQualityAccess();
      authorize();
      return;
    }

    setPwError(
      result === "invalid"
        ? "Invalid access key. Please verify and try again."
        : "Key verification is unavailable right now. Please use the access request form or contact info@rifdata.com."
    );
    setPwShake(true);
    setTimeout(() => setPwShake(false), 600);
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const validation = validateAccessRequest(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      await sendAccessRequest(form);
      setView("submitted");
    } catch {
      setSubmitError(
        "We couldn't send your request right now. Please try again, or email info@rifdata.com directly from your corporate address."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const firstName = form.name.trim().split(/\s+/)[0];

  return (
    <div
      className="site-entry-modal fixed inset-0 z-[9999]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-entry-title"
      aria-describedby="site-entry-notice"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-[#0a0e1a]/50 backdrop-blur-md" />

      {/* Modal container — one scroll layer with margin:auto centering.
          Unlike flex centering + a max-h based on 100dvh, this never clips
          the top of the card when it is taller than the viewport (small
          phones, open on-screen keyboard, embedded webviews without dvh). */}
      <div className="site-entry-scroll relative z-10 h-full overflow-y-auto overscroll-contain">
        <div className="flex min-h-full p-3 sm:p-4">
          <div className="m-auto w-full max-w-2xl">
        <div className="animate-fade-up overflow-hidden rounded-3xl border border-white/40 bg-white shadow-[0_32px_80px_-12px_rgba(0,31,63,0.35)] ring-1 ring-[#0a0e1a]/5">
          {/* ── Top bar ── */}
          <div className="entry-topbar flex items-center justify-between px-5 pt-5 pb-0 sm:px-8 sm:pt-7">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#001f3f]">
                <Lock size={13} className="text-white" aria-hidden />
              </div>
              <div>
                <p className="font-mono text-[9px] tracking-[0.25em] text-[#0a0e1a]/40 uppercase">
                  Restricted Access
                </p>
                <p
                  id="site-entry-title"
                  className="font-display text-sm leading-none font-semibold text-[#0a0e1a] mt-0.5"
                >
                  Institutional Partner Portal
                </p>
              </div>
            </div>
            <div className="hidden items-center gap-1.5 text-[#0a0e1a]/40 sm:flex" aria-hidden>
              <ShieldCheck size={13} />
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase">
                Authorized only
              </span>
            </div>
          </div>

          {/* Confidential notice */}
          <div
            id="site-entry-notice"
            className="entry-notice mx-5 mt-3 rounded-2xl border border-[#0a0e1a]/10 bg-[#f5f1ea]/70 px-4 py-3 sm:mx-8 sm:mt-4"
          >
            <p className="text-xs leading-relaxed font-light text-[#0a0e1a]/75 sm:text-sm">
              <span className="font-semibold text-[#0a0e1a]">
                Access to confidential datasets, linguistic deliverables, and proprietary QA
                schemas
              </span>{" "}
              is limited to authorized partners and verified institutional clients.
            </p>
          </div>

          {/* ── Divider ── */}
          <div className="entry-divider mx-5 mt-4 h-px bg-[#0a0e1a]/8 sm:mx-8 sm:mt-5" />

          {view === "gate" ? (
            /* ── Body: the two access options ── */
            <div className="entry-body grid gap-5 px-5 py-4 sm:px-8 sm:py-6 sm:gap-6 md:grid-cols-[1fr_auto_1fr] md:gap-5">
              {/* Panel A — Direct Access Key */}
              <div className="entry-panel space-y-3 sm:space-y-4 max-md:rounded-2xl max-md:border max-md:border-[#0a0e1a]/12 max-md:bg-[#f5f1ea]/55 max-md:p-4">
                <div>
                  <p className="mb-1 font-mono text-[10px] tracking-[0.22em] text-[#0a0e1a]/35 uppercase">
                    Option A
                  </p>
                  <h3 className="font-display text-base font-semibold text-[#0a0e1a]">
                    Direct Access Key
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed font-light text-[#0a0e1a]/55">
                    Authorized partner? Enter your issued access key to continue immediately.
                  </p>
                </div>

                <form onSubmit={handleAccessKeySubmit} className="space-y-3" noValidate>
                  <div>
                    <label
                      htmlFor="site-entry-password"
                      className="mb-1.5 block text-[13px] font-medium text-[#0a0e1a]"
                    >
                      Access key
                    </label>
                    <div className={`relative ${pwShake ? "animate-[rifdata-shake_0.5s_ease-in-out]" : ""}`}>
                      <KeyRound
                        size={15}
                        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#0a0e1a]/35"
                        aria-hidden
                      />
                      <input
                        id="site-entry-password"
                        type={showPw ? "text" : "password"}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setPwError("");
                        }}
                        placeholder="Enter access key"
                        autoComplete="current-password"
                        autoFocus
                        aria-invalid={Boolean(pwError)}
                        aria-describedby={pwError ? "site-entry-password-error" : undefined}
                        className={`h-11 w-full rounded-xl border bg-[#f5f1ea]/70 pr-10 pl-10 text-sm text-[#0a0e1a] placeholder:text-[#0a0e1a]/35 outline-none transition-all focus:ring-4 ${
                          pwError
                            ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                            : "border-[#0a0e1a]/12 hover:border-[#0a0e1a]/30 focus:border-[#001f3f]/60 focus:ring-[#001f3f]/10"
                        }`}
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowPw(!showPw)}
                        aria-label={showPw ? "Hide access key" : "Show access key"}
                        className="absolute top-1/2 right-3 -translate-y-1/2 text-[#0a0e1a]/30 transition-colors hover:text-[#0a0e1a]/60"
                      >
                        {showPw ? <EyeOff size={15} aria-hidden /> : <Eye size={15} aria-hidden />}
                      </button>
                    </div>
                    <FieldError id="site-entry-password-error" message={pwError} />
                  </div>

                  <button
                    type="submit"
                    disabled={pwLoading || !password.trim()}
                    className="group flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#001f3f] text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(0,31,63,0.55)] transition-all hover:bg-[#003366] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {pwLoading ? (
                      <>
                        <Loader2 size={15} className="animate-spin" aria-hidden />
                        Verifying…
                      </>
                    ) : (
                      <>
                        Unlock Portal
                        <ArrowRight
                          size={14}
                          className="transition-transform group-hover:translate-x-0.5"
                          aria-hidden
                        />
                      </>
                    )}
                  </button>
                </form>

                <ul className="entry-trust space-y-1.5 pt-0.5 text-[12px] leading-snug text-[#0a0e1a]/55">
                  <li className="flex items-start gap-2">
                    <ShieldCheck size={13} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden />
                    Issued personally to authorized partners &amp; institutional clients.
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck size={13} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden />
                    Your key is verified on our servers — never stored on this page.
                  </li>
                </ul>
              </div>

              {/* OR divider */}
              <div className="hidden flex-col items-center justify-center md:flex" aria-hidden>
                <div className="w-px flex-1 bg-[#0a0e1a]/8" />
                <span className="my-3 font-mono text-[10px] tracking-widest text-[#0a0e1a]/25">
                  OR
                </span>
                <div className="w-px flex-1 bg-[#0a0e1a]/8" />
              </div>
              <div className="my-7 flex items-center gap-3 md:hidden" aria-hidden>
                <span className="h-px flex-1 bg-[#0a0e1a]/25" />
                <span className="font-mono text-[10px] tracking-widest text-[#0a0e1a]/35">
                  OR
                </span>
                <span className="h-px flex-1 bg-[#0a0e1a]/25" />
              </div>

              {/* Panel B — Request Institutional Access */}
              <div className="entry-panel space-y-3 sm:space-y-4 max-md:rounded-2xl max-md:border max-md:border-[#0a0e1a]/12 max-md:bg-[#f5f1ea]/55 max-md:p-4">
                <div>
                  <p className="mb-1 font-mono text-[10px] tracking-[0.22em] text-[#0a0e1a]/35 uppercase">
                    Option B
                  </p>
                  <h3 className="font-display text-base font-semibold text-[#0a0e1a]">
                    Request Institutional Access
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed font-light text-[#0a0e1a]/55">
                    Prospective partner? Send your details and we&rsquo;ll provision access to your
                    corporate email within 2 business hours.
                  </p>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] leading-relaxed text-red-700"
                  >
                    <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden />
                    {submitError}
                  </div>
                )}

                <form onSubmit={handleRequestSubmit} className="space-y-3" noValidate>
                  <div>
                    <label htmlFor="site-entry-name" className="mb-1.5 block text-[13px] font-medium text-[#0a0e1a]">
                      Full name <span className="text-red-500" aria-hidden>*</span>
                    </label>
                    <div className="relative">
                      <User size={15} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#0a0e1a]/35" aria-hidden />
                      <input
                        id="site-entry-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => setField("name")(e.target.value)}
                        placeholder="e.g. Sara Amrani"
                        autoComplete="name"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? "site-entry-name-error" : undefined}
                        className={fieldClass(Boolean(errors.name))}
                      />
                    </div>
                    <FieldError id="site-entry-name-error" message={errors.name} />
                  </div>

                  <div>
                    <label htmlFor="site-entry-company" className="mb-1.5 block text-[13px] font-medium text-[#0a0e1a]">
                      Company / institution <span className="text-red-500" aria-hidden>*</span>
                    </label>
                    <div className="relative">
                      <Building2 size={15} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#0a0e1a]/35" aria-hidden />
                      <input
                        id="site-entry-company"
                        type="text"
                        value={form.company}
                        onChange={(e) => setField("company")(e.target.value)}
                        placeholder="e.g. Acme Research Labs"
                        autoComplete="organization"
                        aria-invalid={Boolean(errors.company)}
                        aria-describedby={errors.company ? "site-entry-company-error" : undefined}
                        className={fieldClass(Boolean(errors.company))}
                      />
                    </div>
                    <FieldError id="site-entry-company-error" message={errors.company} />
                  </div>

                  <div>
                    <label htmlFor="site-entry-email" className="mb-1.5 block text-[13px] font-medium text-[#0a0e1a]">
                      Corporate email <span className="text-red-500" aria-hidden>*</span>
                    </label>
                    <div className="relative">
                      <Mail size={15} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#0a0e1a]/35" aria-hidden />
                      <input
                        id="site-entry-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => setField("email")(e.target.value)}
                        placeholder="name@company.com"
                        autoComplete="email"
                        inputMode="email"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? "site-entry-email-error" : undefined}
                        className={fieldClass(Boolean(errors.email))}
                      />
                    </div>
                    <FieldError id="site-entry-email-error" message={errors.email} />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#0a0e1a]/15 bg-white text-sm font-semibold text-[#0a0e1a] transition-all hover:border-[#0a0e1a]/35 hover:bg-[#f5f1ea]/70 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={15} className="animate-spin" aria-hidden />
                        Sending…
                      </>
                    ) : (
                      <>
                        Submit Access Request
                        <Send size={13} aria-hidden />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* ── Request submitted view ── */
            <div className="mx-auto flex max-w-sm flex-col items-center px-8 py-8 text-center sm:py-10">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 ring-1 ring-emerald-200">
                <CheckCircle2 size={26} className="text-emerald-500" aria-hidden />
              </div>
              <h3 className="font-serif-display text-2xl font-semibold text-[#0a0e1a]">
                Request received{firstName ? `, ${firstName}` : ""}.
              </h3>
              <p className="mt-2 text-sm leading-relaxed font-light text-[#0a0e1a]/60">
                Thank you. Our team will review your request and reply to{" "}
                <span className="font-medium text-[#0a0e1a]">{form.email.trim()}</span> within 2
                business hours. Please also check your spam folder.
              </p>
              <p className="mt-3 text-sm text-[#0a0e1a]/60">
                Need us sooner? Write to{" "}
                <a
                  href={`mailto:${QUOTE_RECIPIENT}`}
                  className="font-semibold text-[#1d4ed8] underline-offset-4 hover:underline"
                >
                  {QUOTE_RECIPIENT}
                </a>
                .
              </p>
              <button
                type="button"
                onClick={authorize}
                className="group mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#001f3f] text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(0,31,63,0.55)] transition-all hover:bg-[#003366]"
              >
                Enter Website
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => {
                  setView("gate");
                  setSubmitError("");
                }}
                className="mt-3 text-xs font-medium text-[#0a0e1a]/45 underline-offset-4 transition-colors hover:text-[#0a0e1a] hover:underline"
              >
                Back to access options
              </button>
            </div>
          )}

          {/* ── Footer note ── */}
          <div className="entry-footer px-5 pt-1 pb-4 sm:px-8 sm:pb-6">
            <p className="text-center font-mono text-[10px] tracking-wide text-[#0a0e1a]/55">
              RifData · Institutional Partner Portal · All access attempts are logged.
            </p>
          </div>
        </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes rifdata-shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
      `}</style>
    </div>
  );
}
