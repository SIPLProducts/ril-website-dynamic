import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { contactSchema, submitSustainabilityContact } from "@/lib/contact.functions";

const blank = { full_name: "", email: "", mobile: "", organisation: "", message: "", website: "" };

export function SustainabilityContactButton({ className, label = "Contact us" }: { className?: string; label?: string }) {
  const submit = useServerFn(submitSustainabilityContact);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof blank, string>>>({});
  const [submitError, setSubmitError] = useState("");
  const set = (k: keyof typeof blank, v: string) => {
    setF((p) => ({ ...p, [k]: v }));
    setErrors((p) => ({ ...p, [k]: "" }));
    setSubmitError("");
  };
  const fieldError = (k: keyof typeof blank) => errors[k] ? <p id={`sc-${k}-error`} role="alert" className="mt-1 text-xs text-destructive">{errors[k]}</p> : null;
  const fieldProps = (k: keyof typeof blank) => ({
    "aria-invalid": Boolean(errors[k]),
    "aria-describedby": errors[k] ? `sc-${k}-error` : undefined,
    className: errors[k] ? "border-destructive" : "",
  });
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setSubmitError("");
    const r = contactSchema.safeParse(f);
    if (!r.success) {
      const next: Partial<Record<keyof typeof blank, string>> = {};
      for (const issue of r.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && key in blank) {
          next[key as keyof typeof blank] = key === "message" ? "Message must be at least 5 characters." : issue.message;
        }
      }
      setErrors(next);
      toast.error("Please check the highlighted fields.");
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const result = await submit({ data: r.data });
      if (result.emailed) toast.success("Thank you — your enquiry was received and the email notification was sent to our team.");
      else toast.warning("Your enquiry was received, but the email notification could not be sent. You do not need to submit it again.", { duration: 10000 });
      setF(blank); setOpen(false);
    }
    catch (err) {
      const message = err instanceof Error ? err.message : "Could not send your message. Please try again.";
      setSubmitError(message);
      toast.error(message);
    }
    finally { setBusy(false); }
  }
  return (
    <>
      <Button type="button" onClick={() => { setErrors({}); setSubmitError(""); setOpen(true); }} className={className}><Mail className="size-4" /> {label}</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>Contact us</DialogTitle></DialogHeader>
          <form onSubmit={onSubmit} noValidate className="space-y-3" aria-busy={busy}>
            <div><Label htmlFor="sc-name">Full name *</Label><Input id="sc-name" {...fieldProps("full_name")} maxLength={120} value={f.full_name} onChange={(e) => set("full_name", e.target.value)} />{fieldError("full_name")}</div>
            <div><Label htmlFor="sc-email">Email *</Label><Input id="sc-email" {...fieldProps("email")} type="email" maxLength={200} value={f.email} onChange={(e) => set("email", e.target.value)} />{fieldError("email")}</div>
            <div><Label htmlFor="sc-mob">Mobile number *</Label><Input id="sc-mob" {...fieldProps("mobile")} type="tel" inputMode="tel" maxLength={20} value={f.mobile} onChange={(e) => set("mobile", e.target.value)} />{fieldError("mobile")}</div>
            <div><Label htmlFor="sc-org">Organisation</Label><Input id="sc-org" {...fieldProps("organisation")} maxLength={200} value={f.organisation} onChange={(e) => set("organisation", e.target.value)} />{fieldError("organisation")}</div>
            <div><Label htmlFor="sc-msg">Message *</Label><Textarea id="sc-msg" {...fieldProps("message")} rows={5} maxLength={2000} value={f.message} onChange={(e) => set("message", e.target.value)} />{fieldError("message")}</div>
            <input tabIndex={-1} autoComplete="off" className="hidden" value={f.website} onChange={(e) => set("website", e.target.value)} aria-hidden />
            {submitError && <p role="alert" className="text-sm text-destructive">{submitError}</p>}
            <div className="flex justify-end"><Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send message"}</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
