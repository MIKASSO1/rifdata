import { describe, it, expect, vi, afterEach } from "vitest";
import {
  QUALITY_ACCESS_SESSION_KEY,
  buildAccessBody,
  buildAccessSubject,
  buildAccessTemplateParams,
  grantQualityAccess,
  hasQualityAccess,
  isAccessConfigured,
  sendAccessRequest,
  describeAccessRequestError,
  accessRequestErrorUserMessage,
  validateAccessRequest,
  type AccessRequestData,
} from "./accessRequest";
import { QUOTE_RECIPIENT } from "./quoteForm";

const validRequest: AccessRequestData = {
  name: "Sara Amrani",
  company: "Acme Research Labs",
  email: "sara@acmelabs.io",
  note: "Evaluating Tarifit QA schemas for our ASR benchmark.",
};

describe("validateAccessRequest", () => {
  it("passes a fully valid request (note is optional)", () => {
    expect(validateAccessRequest(validRequest)).toEqual({});
    expect(validateAccessRequest({ ...validRequest, note: "" })).toEqual({});
  });

  it("requires name, company and email", () => {
    const errors = validateAccessRequest({
      name: "  ",
      company: "",
      email: "",
      note: "",
    });
    expect(Object.keys(errors).sort()).toEqual(["company", "email", "name"]);
  });

  it("rejects malformed emails and free providers", () => {
    expect(
      validateAccessRequest({ ...validRequest, email: "not-an-email" }).email
    ).toBeTruthy();
    expect(
      validateAccessRequest({ ...validRequest, email: "sara@gmail.com" }).email
    ).toMatch(/corporate/i);
    expect(
      validateAccessRequest({ ...validRequest, email: "sara@YAHOO.FR" }).email
    ).toBeTruthy();
  });

  it("accepts corporate domains", () => {
    expect(
      validateAccessRequest({ ...validRequest, email: "sara@acmelabs.io" })
    ).toEqual({});
    expect(
      validateAccessRequest({ ...validRequest, email: "sara@rifdata.com" })
    ).toEqual({});
  });
});

describe("access email builders", () => {
  it("builds a clear subject naming the company", () => {
    expect(buildAccessSubject(validRequest)).toBe(
      "Quality Portal access request — Acme Research Labs"
    );
  });

  it("includes every field in the plain-text body", () => {
    const body = buildAccessBody(validRequest);
    expect(body).toContain("Sara Amrani");
    expect(body).toContain("Acme Research Labs");
    expect(body).toContain("sara@acmelabs.io");
    expect(body).toContain("Evaluating Tarifit QA schemas");
  });

  it("targets info@rifdata.com and exposes template params", () => {
    const params = buildAccessTemplateParams(validRequest);
    expect(QUOTE_RECIPIENT).toBe("info@rifdata.com");
    expect(params.to_email).toBe("info@rifdata.com");
    expect(params.subject).toBe(
      "Quality Portal access request — Acme Research Labs"
    );
    expect(params.reply_to).toBe("sara@acmelabs.io");
    expect(params.work_email).toBe("sara@acmelabs.io");
    expect(params.company).toBe("Acme Research Labs");
    expect(params.message).toContain("ASR benchmark");
  });
});

describe("sendAccessRequest configuration guard", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("rejects with a clear message when EmailJS is not configured", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("VITE_EMAILJS_SERVICE_ID", "");
    vi.stubEnv("VITE_EMAILJS_TEMPLATE_ID", "");
    vi.stubEnv("VITE_EMAILJS_PUBLIC_KEY", "");
    expect(isAccessConfigured()).toBe(false);
    await expect(sendAccessRequest(validRequest)).rejects.toThrow(
      /not configured/i
    );
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining("[EmailJS] access request submission failed"),
      expect.objectContaining({ message: expect.stringMatching(/not configured/i) }),
      expect.anything()
    );
    errorSpy.mockRestore();
  });
});

describe("quality access session flag", () => {
  afterEach(() => {
    sessionStorage.clear();
  });

  it("defaults to no access and records a server grant", () => {
    expect(hasQualityAccess()).toBe(false);
    grantQualityAccess();
    expect(sessionStorage.getItem(QUALITY_ACCESS_SESSION_KEY)).toBe("granted");
    expect(hasQualityAccess()).toBe(true);
  });
});

describe("access request error surfacing", () => {
  it("re-exports the real-error helpers for EmailJS status/text failures", () => {
    expect(
      describeAccessRequestError({ status: 429, text: "Too many requests" })
    ).toEqual({
      status: 429,
      text: "Too many requests",
      message: "Too many requests",
    });
    expect(
      accessRequestErrorUserMessage({ status: 429, text: "Too many requests" })
    ).toContain("429");
  });
});
