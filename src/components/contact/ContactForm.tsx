import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { API_BASE } from "@/config/api";

const EMPTY_FORM = {
  name: "",
  companyName: "",
  email: "",
  contactNumber: "",
  message: "",
};

type FieldName = keyof typeof EMPTY_FORM;

const FIELDS: { name: FieldName; label: string; placeholder: string; type: string; autoComplete: string; optional?: boolean }[] = [
  { name: "name", label: "Name", placeholder: "Your full name", type: "text", autoComplete: "name" },
  { name: "companyName", label: "Company name", placeholder: "Your company", type: "text", autoComplete: "organization", optional: true },
  { name: "email", label: "Email", placeholder: "you@company.com", type: "email", autoComplete: "email" },
  { name: "contactNumber", label: "Contact number", placeholder: "+91 00000 00000", type: "tel", autoComplete: "tel" },
];

function inputClass(error?: string) {
  return `w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-500 transition-all duration-300 focus:outline-none ${
    error
      ? "border-rose-400 focus:shadow-[0_0_0_4px_rgba(244,63,94,0.12)]"
      : "border-slate-300 focus:border-brand-blue-500 focus:shadow-[0_0_0_4px_rgba(37,99,235,0.12)]"
  }`;
}

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const setField = (name: FieldName, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const nextErrors: Partial<Record<FieldName, string>> = {};
    if (!form.name.trim()) nextErrors.name = "Name is required.";
    if (!form.email.trim()) nextErrors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = "Enter a valid email address.";
    if (!form.contactNumber.trim()) nextErrors.contactNumber = "Contact number is required.";
    else if (!/^[\d\s()+-]+$/.test(form.contactNumber) || form.contactNumber.replace(/\D/g, "").length < 7)
      nextErrors.contactNumber = "Enter a valid contact number.";
    if (!form.message.trim()) nextErrors.message = "Message is required.";
    return nextErrors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setSubmitError(data?.error ?? "Something went wrong sending your message. Please try again.");
        return;
      }
      setIsSubmitted(true);
    } catch {
      setSubmitError("We couldn't reach our servers. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="scroll-mt-24 rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_30px_70px_-30px_rgba(15,23,42,0.18)] sm:p-7"
    >
      {isSubmitted ? (
        <div role="status" className="flex flex-col items-center py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-green-50 text-brand-green-600">
            <CheckCircle2 size={32} strokeWidth={1.5} />
          </span>
          <h2 className="mt-5 text-2xl font-bold text-slate-900">Thanks, {form.name.trim().split(" ")[0]}!</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
            Your message has been received. Our team will get back to you shortly.
          </p>
        </div>
      ) : (
        <>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Send us a message</h2>

          <form noValidate onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {FIELDS.map((field) => (
                <div key={field.name} className="flex flex-col gap-2">
                  <label htmlFor={field.name} className="text-sm font-semibold text-slate-900">
                    {field.label}{" "}
                    {field.optional ? (
                      <span className="font-normal text-slate-500">(optional)</span>
                    ) : (
                      <span className="text-orange-700">*</span>
                    )}
                  </label>
                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type}
                    autoComplete={field.autoComplete}
                    required={!field.optional}
                    value={form[field.name]}
                    onChange={(e) => setField(field.name, e.target.value)}
                    placeholder={field.placeholder}
                    aria-invalid={Boolean(errors[field.name])}
                    aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
                    className={inputClass(errors[field.name])}
                  />
                  {errors[field.name] && (
                    <span id={`${field.name}-error`} className="text-xs font-medium text-rose-600">
                      {errors[field.name]}
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="message" className="text-sm font-semibold text-slate-900">
                Message <span className="text-orange-700">*</span>
              </label>
              <textarea
                id="message"
                name="message"
                rows={2}
                required
                value={form.message}
                onChange={(e) => {
                  const el = e.target;
                  // Grow (and shrink) with the text; the second term accounts for the border.
                  el.style.height = "auto";
                  el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
                  setField("message", el.value);
                }}
                placeholder="Tell us what you need help with"
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "message-error" : undefined}
                className={`${inputClass(errors.message)} resize-none overflow-hidden`}
              />
              {errors.message && (
                <span id="message-error" className="text-xs font-medium text-rose-600">
                  {errors.message}
                </span>
              )}
            </div>

            {submitError && (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-600">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-blue-500 px-6 py-3 text-base font-semibold text-white transition-colors duration-300 hover:bg-brand-blue-600 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting && <Loader2 size={18} className="animate-spin" />}
              {isSubmitting ? "Sending..." : "Send message"}
            </button>

            <p className="text-center text-xs text-slate-600">
              See our{" "}
              <Link to="/privacy-policy" className="font-semibold text-brand-blue-600 underline underline-offset-2">
                Privacy Policy
              </Link>{" "}
              for how we handle your details.
            </p>
          </form>
        </>
      )}
    </section>
  );
}
