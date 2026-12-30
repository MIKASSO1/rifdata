import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import emailjs from "@emailjs/browser";
import { QualityGateway } from "./QualityGateway";

vi.mock("@emailjs/browser", () => ({
  default: { send: vi.fn() },
}));

const sendMock = vi.mocked(emailjs.send);

const renderGateway = () =>
  render(
    <MemoryRouter>
      <QualityGateway />
    </MemoryRouter>
  );

const fillForm = () => {
  fireEvent.change(screen.getByLabelText(/^full name/i), {
    target: { value: "Sara Amrani" },
  });
  fireEvent.change(screen.getByLabelText(/^company \/ institution/i), {
    target: { value: "Acme Research Labs" },
  });
  fireEvent.change(screen.getByLabelText(/^corporate email/i), {
    target: { value: "sara@acmelabs.io" },
  });
};

const submit = () =>
  fireEvent.click(screen.getByRole("button", { name: /request access/i }));

describe("QualityGateway", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_EMAILJS_SERVICE_ID", "service_test");
    vi.stubEnv("VITE_EMAILJS_TEMPLATE_ID", "template_test");
    vi.stubEnv("VITE_EMAILJS_PUBLIC_KEY", "key_test");
    sendMock.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("shows field errors and does not send when required fields are empty", async () => {
    renderGateway();
    submit();

    await waitFor(() =>
      expect(
        screen.getByText(/please enter your full name/i)
      ).toBeInTheDocument()
    );
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("rejects free email providers before sending", async () => {
    renderGateway();
    fireEvent.change(screen.getByLabelText(/^full name/i), {
      target: { value: "Sara Amrani" },
    });
    fireEvent.change(screen.getByLabelText(/^company \/ institution/i), {
      target: { value: "Acme Research Labs" },
    });
    fireEvent.change(screen.getByLabelText(/^corporate email/i), {
      target: { value: "sara@gmail.com" },
    });
    submit();

    await waitFor(() =>
      expect(screen.getByText(/corporate or institutional email/i)).toBeInTheDocument()
    );
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("sends the request to info@rifdata.com and shows confirmation", async () => {
    sendMock.mockResolvedValue({ status: 200, text: "OK" } as never);
    renderGateway();

    fillForm();
    submit();

    await waitFor(() =>
      expect(screen.getByText(/request received/i)).toBeInTheDocument()
    );

    expect(sendMock).toHaveBeenCalledTimes(1);
    const params = sendMock.mock.calls[0][2] as Record<string, string>;
    expect(params.to_email).toBe("info@rifdata.com");
    expect(params.subject).toBe(
      "Quality Portal access request — Acme Research Labs"
    );
    expect(params.reply_to).toBe("sara@acmelabs.io");
    expect(screen.getByText(/sara@acmelabs\.io/)).toBeInTheDocument();
  });
});
