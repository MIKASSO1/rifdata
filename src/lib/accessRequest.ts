import emailjs from "@emailjs/browser";
import { isFreeEmail, logEmailError, QUOTE_RECIPIENT } from "@/lib/quoteForm";

/** Same real-error surfacing as the quote form, named for access requests. */
export {
  describeEmailError as describeAccessRequestError,
  emailErrorUserMessage as accessRequestErrorUserMessage,
} from "@/lib/quoteForm";

export interface AccessRequestData {
  name: string;
  company: string;
  email: string;
  note: string;
}

export type AccessRequestErrors = Partial<Record<keyof AccessRequestData, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns field errors — an empty object means the request is valid. */
export const validateAccessRequest = (
  data: AccessRequestData
): AccessRequestErrors => {
  const errors: AccessRequestErrors = {};
  const email = data.email.trim();

  if (!data.name.trim()) {
    errors.name = "Please enter your full name.";
  }
  if (!data.company.trim()) {
    errors.company = "Please enter your company or institution.";
  }
  if (!email) {
    errors.email = "Please enter your corporate email address.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "Please enter a valid email address.";
  } else if (isFreeEmail(email)) {
    errors.email =
      "Please use a corporate or institutional email — free providers are not accepted.";
  }

  return errors;
};

/** Email subject sent to the RifData access desk. */
export const buildAccessSubject = (data: AccessRequestData): string =>
  `Quality Portal access request — ${data.company.trim()}`;

/** Plain-text body exposed to the EmailJS template as {{email_body}}. */
export const buildAccessBody = (data: AccessRequestData): string =>
  [
    "New institutional access request — RifData Quality Portal",
    "",
    `Full Name: ${data.name.trim()}`,
    `Company / Institution: ${data.company.trim()}`,
    `Corporate Email: ${data.email.trim()}`,
    "",
    "Context:",
    data.note.trim() || "(not provided)",
  ].join("\n");

/** Params exposed to the EmailJS template. */
export const buildAccessTemplateParams = (
  data: AccessRequestData
): Record<string, string> => ({
  to_email: QUOTE_RECIPIENT,
  subject: buildAccessSubject(data),
  email_body: buildAccessBody(data),
  from_name: data.name.trim(),
  company: data.company.trim(),
  work_email: data.email.trim(),
  reply_to: data.email.trim(),
  message: data.note.trim(),
});

/**
 * Reads EmailJS credentials at call time so tests and deployments can stub them.
 * Uses the same variables as the quote form — no separate secrets required.
 */
const readEmailJsConfig = () => ({
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID ?? "",
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? "",
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? "",
});

export const isAccessConfigured = (): boolean => {
  const { serviceId, templateId, publicKey } = readEmailJsConfig();
  return Boolean(serviceId && templateId && publicKey);
};

/**
 * Delivers an access request to info@rifdata.com via EmailJS.
 * Rejects with a clear message when EmailJS is not configured or delivery fails.
 * NOTE: Real authentication must be enforced server-side (e.g. Vercel Edge
 * Middleware / protected route). Client-side checks alone are not access control.
 */
/**
 * Session flag consulted by the /quality route guard in App.tsx.
 *
 * It must ONLY be set after a successful *server-side* verification
 * (e.g. a Vercel function that validates a one-time code and sets an
 * HttpOnly cookie — see docs/QUALITY_ACCESS.md). Submitting the access
 * request form below does NOT grant access and never sets this flag.
 */
export const QUALITY_ACCESS_SESSION_KEY = "rifdata:quality-access";

export const hasQualityAccess = (): boolean => {
  try {
    return sessionStorage.getItem(QUALITY_ACCESS_SESSION_KEY) === "granted";
  } catch {
    return false;
  }
};

export const grantQualityAccess = (): void => {
  try {
    sessionStorage.setItem(QUALITY_ACCESS_SESSION_KEY, "granted");
  } catch {
    // Storage unavailable (private mode, etc.) — access will simply not persist.
  }
};

export const sendAccessRequest = (
  data: AccessRequestData
): Promise<unknown> => {
  const { serviceId, templateId, publicKey } = readEmailJsConfig();
  if (!serviceId || !templateId || !publicKey) {
    const error = new Error(
      "Email delivery is not configured yet. Please email info@rifdata.com directly from your corporate address."
    );
    logEmailError("access request submission", error);
    return Promise.reject(error);
  }

  return emailjs
    .send(serviceId, templateId, buildAccessTemplateParams(data), {
      publicKey,
      blockHeadless: true,
      limitRate: {
        id: "access-request",
        throttle: 60_000,
      },
    })
    .catch((error) => {
      logEmailError("access request submission", error);
      throw error;
    });
};
