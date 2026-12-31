import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import emailjs from "@emailjs/browser";
import { QualityGatewayModal } from "./QualityGatewayModal";
import { QUALITY_ACCESS_SESSION_KEY } from "@/lib/accessRequest";

vi.mock("@emailjs/browser", () => ({
  default: { send: vi.fn() },
}));

const sendMock = vi.mocked(emailjs.send);
const fetchMock = vi.fn();

const renderModal = (onClose = vi.fn()) =>
  render(
    <MemoryRouter>
      <QualityGatewayModal onClose={onClose} redirectTo={null} />
    </MemoryRouter>
  );

const fillRequestForm = (email = "sara@acmelabs.io") => {
  fireEvent.change(screen.getByLabelText(/^full name/i), {
    target: { value: "Sara Amrani" },
  });
  fireEvent.change(screen.getByLabelText(/^company \/ institution/i), {
    target: { value: "Acme Research Labs" },
  });
  fireEvent.change(screen.getByLabelText(/^corporate email/i), {
    target: { value: email },
  });
};

describe("QualityGatewayModal (site entry gate)", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_EMAILJS_SERVICE_ID", "service_test");
    vi.stubEnv("VITE_EMAILJS_TEMPLATE_ID", "template_test");
    vi.stubEnv("VITE_EMAILJS_PUBLIC_KEY", "key_test");
    sendMock.mockReset();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    sessionStorage.clear();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it("renders the entry gate with the confidential notice and both options", () => {
    renderModal();

    expect(screen.getByText(/restricted access/i)).toBeInTheDocument();
    expect(screen.getByText("Institutional Partner Portal")).toBeInTheDocument();
    expect(
      screen.getByText(/RifData · Institutional Partner Portal · All access attempts are logged\./)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/access to confidential datasets, linguistic deliverables/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/direct access key/i)).toBeInTheDocument();
    expect(screen.getByText(/request institutional access/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /unlock portal/i })
    ).toBeInTheDocument();
  });

  it("rejects an invalid access key returned by the server", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 401 });
    const onClose = vi.fn();
    renderModal(onClose);

    fireEvent.change(screen.getByLabelText(/^access key/i), {
      target: { value: "wrong-key" },
    });
    fireEvent.click(screen.getByRole("button", { name: /unlock portal/i }));

    await waitFor(() =>
      expect(screen.getByText(/invalid access key/i)).toBeInTheDocument()
    );
    expect(onClose).not.toHaveBeenCalled();
  });

  it("enters the site (and unlocks /quality) when the server verifies the key", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    const onClose = vi.fn();
    renderModal(onClose);

    fireEvent.change(screen.getByLabelText(/^access key/i), {
      target: { value: "issued-key" },
    });
    fireEvent.click(screen.getByRole("button", { name: /unlock portal/i }));

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(sessionStorage.getItem(QUALITY_ACCESS_SESSION_KEY)).toBe("granted");
  });

  it("rejects free email providers in the request form without sending", async () => {
    renderModal();
    fillRequestForm("sara@gmail.com");
    fireEvent.click(
      screen.getByRole("button", { name: /submit access request/i })
    );

    await waitFor(() =>
      expect(
        screen.getByText(/corporate or institutional email/i)
      ).toBeInTheDocument()
    );
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("shows the real EmailJS status/text in the alert and logs it to the console", async () => {
    sendMock.mockRejectedValue({ status: 403, text: "The user account is not active" } as never);
    const errorSpy = vi.mocked(console.error);
    renderModal();

    fillRequestForm();
    fireEvent.click(screen.getByRole("button", { name: /submit access request/i }));

    await waitFor(() =>
      expect(screen.getByText(/status 403/i)).toBeInTheDocument()
    );
    expect(screen.getByText(/not active/i)).toBeInTheDocument();
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining("[EmailJS] access request submission failed"),
      expect.objectContaining({ status: 403, text: "The user account is not active" }),
      expect.anything()
    );
  });

  it("sends the access request, then lets the visitor enter the website", async () => {
    sendMock.mockResolvedValue({ status: 200, text: "OK" } as never);
    const onClose = vi.fn();
    renderModal(onClose);

    fillRequestForm();
    fireEvent.click(
      screen.getByRole("button", { name: /submit access request/i })
    );

    await waitFor(() =>
      expect(screen.getByText(/request received/i)).toBeInTheDocument()
    );
    expect(sendMock).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem(QUALITY_ACCESS_SESSION_KEY)).not.toBe("granted");

    fireEvent.click(screen.getByRole("button", { name: /enter website/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
