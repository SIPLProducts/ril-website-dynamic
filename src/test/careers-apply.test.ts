import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  upload: vi.fn(), insert: vi.fn(), update: vi.fn(), send: vi.fn(),
  admin: { from: vi.fn(), storage: { from: vi.fn() } },
}));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const builder = {
      middleware: () => builder,
      inputValidator: () => builder,
      handler: (handler: unknown) => handler,
    };
    return builder;
  },
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: mocks.admin }));
vi.mock("@/lib/smtp-env.server", () => ({ envSmtp: () => null }));
vi.mock("@/lib/send-mail.server", () => ({
  sendMail: mocks.send,
  friendlySmtpError: () => "Delivery failed",
}));

import { submitApplication } from "@/lib/careers-apply.functions";

const fields = {
  position: "Engineer", reference: "TEST-EMAIL", full_name: "Email Flow Test",
  email: "candidate@example.com", mobile: "+919876543210", location: "Hyderabad",
  qualification: "B.Tech", experience: "3", cover_note: "Test application", website: "",
};
const resume = new TextEncoder().encode("Test resume").buffer;
const submit = submitApplication as unknown as (input: {
  data: { fields: typeof fields; file: { name: string; type: string; arrayBuffer: () => Promise<ArrayBuffer> } };
}) => Promise<{ ok: boolean }>;
const apply = () => submit({ data: { fields, file: {
  name: "resume.pdf", type: "application/pdf", arrayBuffer: async () => resume,
} } });

beforeEach(() => {
  vi.resetAllMocks();
  mocks.upload.mockResolvedValue({ error: null });
  mocks.insert.mockResolvedValue({ data: { id: "application-id" }, error: null });
  mocks.update.mockResolvedValue({ error: null });
  mocks.admin.storage.from.mockReturnValue({ upload: mocks.upload });
  mocks.admin.from.mockImplementation((table: string) => {
    const chain = {
      select: () => chain, eq: () => chain,
      gte: async () => ({ count: 0 }),
      single: mocks.insert,
      maybeSingle: async () => ({ data: table === "email_settings" ? {
        enabled: true, host: "smtp.example.com", port: 587, secure: false,
        username: "sender@example.com", password: "test-only", from_email: "sender@example.com",
        from_name: "Test", careers_to: "careers@ramky.com",
      } : { ...fields, resume_path: "careers/applications/resume.pdf", resume_name: "resume.pdf" } }),
      insert: () => chain,
      update: (values: unknown) => ({ eq: () => mocks.update(values) }),
    };
    return chain;
  });
});

describe("automatic career application email", () => {
  it("waits for automatic delivery and Sent status before returning, including the uploaded resume", async () => {
    let finish: (() => void) | undefined;
    mocks.send.mockImplementation(() => new Promise<void>((resolve) => { finish = resolve; }));
    let returned = false;
    const submission = apply().then((result) => { returned = true; return result; });
    await vi.waitFor(() => expect(mocks.send).toHaveBeenCalledOnce());
    expect(mocks.upload).toHaveBeenCalledOnce();
    expect(mocks.insert).toHaveBeenCalledOnce();
    expect(returned).toBe(false);
    expect(mocks.update).not.toHaveBeenCalled();
    expect(mocks.send).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      to: "careers@ramky.com",
      replyTo: { email: "candidate@example.com", name: "Email Flow Test" },
      attachments: [{ filename: "resume.pdf", content: btoa("Test resume") }],
    }));
    if (!finish) throw new Error("Email delivery did not start");
    finish();
    expect(await submission).toEqual({ ok: true });
    expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ email_status: "sent", email_sent: true }));
  });

  it("keeps the saved submission successful and records Failed when delivery fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.send.mockRejectedValue(new Error("SMTP rejected"));
    expect(await apply()).toEqual({ ok: true });
    expect(mocks.insert).toHaveBeenCalledOnce();
    expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({
      email_status: "failed", email_sent: false, email_error: "Delivery failed",
    }));
    vi.restoreAllMocks();
  });

  it("does not email an application that could not be saved", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.insert.mockResolvedValue({ data: null, error: new Error("Save failed") });
    await expect(apply()).rejects.toThrow("Could not submit application");
    expect(mocks.send).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });
});