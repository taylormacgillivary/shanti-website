"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { yttApplicationFields, yttApplicationSchema, yttQuestions, yttTraining, type YttApplication, type YttQuestionKey } from "@/lib/ytt-application-schema";
import type { YttApplicationMode } from "@/lib/ytt-application-workflow";

type FormData = Omit<YttApplication, "applicationConsent"> & { applicationConsent: boolean };
const initialData: FormData = {
  fullName: "", preferredName: "", email: "", phone: "", attendance: "", immersion: [], immersionOther: "",
  background: "", support: [], supportNotes: "", focus: "", focusOther: "", outcomes: [], outcomesOther: "",
  callTopics: [], callTopicsOther: "", applicationConsent: false, marketingConsent: false, website: "",
};
const steps = [
  { title: "A little about you", short: "Your details", description: "Let’s start with how we can reach you.", fields: ["fullName", "preferredName", "email", "phone"] },
  { title: "Make room for your practice", short: "The immersion", description: "Three core modules. One focused month of study, practice, and connection.", fields: ["attendance", "immersion", "immersionOther"] },
  { title: "Meet yourself where you are", short: "Practice & support", description: "Every body is welcome here. Help us understand your practice and how to support you.", fields: ["background", "support", "supportNotes"] },
  { title: "Where is yoga calling you?", short: "Your intentions", description: "We welcome future teachers and those drawn to deeper personal study equally.", fields: ["focus", "focusOther", "outcomes", "outcomesOther"] },
  { title: "Ready to apply?", short: "Review & submit", description: "Add any questions you have, then review and submit your application.", fields: ["callTopics", "callTopicsOther", "applicationConsent", "marketingConsent", "website"] },
];

export function YttTrainingApplication({ mode }: { mode: YttApplicationMode }) {
  const [formReady, setFormReady] = useState(false);
  const [data, setData] = useState<FormData>(initialData);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ preview: boolean } | null>(null);
  const submissionId = useRef<string | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const errorSummary = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  useEffect(() => { setFormReady(true); }, []);

  function update<K extends keyof FormData>(key: K, value: FormData[K]) {
    setData(previous => ({ ...previous, [key]: value }));
    setErrors(previous => ({ ...previous, [key]: "", form: "" }));
  }
  function goTo(next: number) {
    setStep(next);
    setErrors({});
    focusTitle();
  }
  function focusTitle() {
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true });
      title.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  function showErrors(next: Record<string, string>) {
    setErrors(next);
    requestAnimationFrame(() => errorSummary.current?.focus());
  }
  function validateStep() {
    const next: Record<string, string> = {};
    for (const key of steps[step].fields as (keyof FormData)[]) {
      const parsed = yttApplicationFields.shape[key].safeParse(data[key]);
      if (!parsed.success) next[key] = parsed.error.issues[0].message;
    }
    for (const key of ["immersion", "focus", "outcomes", "callTopics"] as const) {
      if (!steps[step].fields.includes(key)) continue;
      const values = typeof data[key] === "string" ? [data[key]] : data[key];
      const otherKey = `${key}Other` as const;
      if (values.includes("other") && !data[otherKey].trim()) next[otherKey] = "Please add a few words for 'Other'.";
    }
    if (!Object.keys(next).length) return true;
    showErrors(next);
    return false;
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || !validateStep()) return;
    if (step < steps.length - 1) { goTo(step + 1); return; }
    const parsed = yttApplicationSchema.safeParse(data);
    if (!parsed.success) {
      const invalid = String(parsed.error.issues[0].path[0]);
      setStep(Math.max(0, steps.findIndex(item => item.fields.includes(invalid))));
      showErrors(Object.fromEntries(parsed.error.issues.map(issue => [String(issue.path[0]), issue.message])));
      return;
    }
    busy.current = true;
    setSending(true);
    submissionId.current ??= crypto.randomUUID();
    try {
      const response = await fetch("/api/ytt-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: submissionId.current, application: parsed.data }),
        signal: AbortSignal.timeout(20_000),
      });
      const body = await response.json();
      if (!response.ok || !body.success) throw new Error(body.message || "Unable to submit. Please try again.");
      setResult({ preview: body.preview === true });
      // Answers stay only in component memory while filling in the application.
      setData(initialData);
      focusTitle();
    } catch (error) {
      showErrors({ form: error instanceof Error ? error.message : "Unable to submit. Your answers are still here; please try again." });
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  function fieldError(key: string) {
    return errors[key] ? <p id={`${key}-error`} className="mt-2 text-sm text-red-700">{errors[key]}</p> : null;
  }
  function textField(key: "fullName" | "preferredName" | "email" | "phone", label: string, autoComplete: string, type = "text", optional = false) {
    return <div>
      <label htmlFor={key} className="mb-2 block text-sm font-semibold text-stone-800">{label} {optional && <span className="font-normal text-stone-500">(optional)</span>}</label>
      <Input id={key} name={key} autoComplete={autoComplete} type={type} required={!optional} value={data[key]} onChange={event => update(key, event.target.value)} maxLength={{ fullName: 120, preferredName: 80, email: 254, phone: 40 }[key]} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${key}-error` : undefined} className="h-12 bg-white text-base" />
      {fieldError(key)}
    </div>;
  }
  function notes(key: "background" | "supportNotes" | "immersionOther" | "focusOther" | "outcomesOther" | "callTopicsOther", label: string, required = false) {
    return <div className="space-y-2">
      <label htmlFor={key} className="block text-sm font-semibold text-stone-800">{label}</label>
      <Textarea id={key} name={key} rows={key === "background" ? 4 : 2} maxLength={2000} required={required} value={data[key]} onChange={event => update(key, event.target.value)} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${key}-error` : undefined} className="bg-white text-base" />
      {fieldError(key)}
    </div>;
  }
  function question(key: YttQuestionKey, multiple = false, help?: string) {
    const current = data[key];
    const selected = Array.isArray(current) ? current : [current];
    return <fieldset aria-describedby={`${key}-help${errors[key] ? ` ${key}-error` : ""}`}>
      <legend className="text-base font-semibold leading-relaxed text-stone-900">{yttQuestions[key].title}</legend>
      <p id={`${key}-help`} className="mb-4 mt-1 text-sm text-stone-500">{help || (multiple ? "Select all that apply." : "Choose one.")}</p>
      <div className="space-y-3">
        {yttQuestions[key].options.map(option => <label key={option.value} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm leading-relaxed transition-colors hover:border-sage-green ${selected.includes(option.value) ? "border-sage-green bg-sage-green/10" : "border-stone-200 bg-white"}`}>
          <input type={multiple ? "checkbox" : "radio"} name={key} value={option.value} checked={selected.includes(option.value)} className="mt-1 h-4 w-4 shrink-0 accent-[#617638]" aria-invalid={!!errors[key]} onChange={event => {
            if (!multiple) { update(key as "attendance" | "focus", option.value); return; }
            const exclusive = key === "support" ? ["none", "private"] : key === "callTopics" ? ["ready"] : ["all"];
            let next = selected.filter(value => !exclusive.includes(value));
            next = event.target.checked ? (exclusive.includes(option.value) ? [option.value] : [...next, option.value]) : next.filter(value => value !== option.value);
            update(key as "immersion" | "support" | "outcomes" | "callTopics", next);
          }} />
          <span>{option.label}</span>
        </label>)}
      </div>
      {fieldError(key)}
      {selected.includes("other") && <div className="mt-4">{notes(`${key}Other` as "immersionOther" | "focusOther" | "outcomesOther" | "callTopicsOther", "Please tell us a little more", true)}</div>}
    </fieldset>;
  }

  return <div className="bg-[#f8f7f3] pb-20 text-stone-800">
    {mode === "preview" && <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm text-amber-900" role="status"><strong>Unpublished preview.</strong> Submissions are simulated. No applications, emails, or bookings are sent.</div>}
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:pt-16">
      <Link href="/teacher-training/ytt-200-hour" className="inline-flex items-center gap-2 text-sm text-stone-600 hover:text-sage-green"><ArrowLeft className="h-4 w-4" /> Back to the training</Link>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-16">
        <aside className="lg:sticky lg:top-28">
          <div className="mb-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-[.18em] text-[#617638]"><Leaf className="h-5 w-5" /> Your next chapter</div>
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Begin your<br className="hidden lg:block" /> yoga journey.</h1>
          <p className="mt-4 leading-relaxed text-stone-600">Apply for Shanti’s 200-hour foundational training. Tell us about your practice, your interests, and what you hope to learn.</p>
          <div className="my-6 border-y border-stone-200 py-5 text-sm">
            <p className="flex items-center gap-3"><CalendarDays className="h-5 w-5 shrink-0 text-[#617638]" /> Spring 2027 · Three modules</p>
          </div>
          <ol className="hidden space-y-4 lg:block" aria-label="Application progress">
            {steps.map((item, index) => <li key={item.short} aria-current={!result && index === step ? "step" : undefined} className={`flex items-center gap-3 text-sm ${index === step && !result ? "font-semibold text-stone-900" : "text-stone-500"}`}>
              <span className={`flex h-7 w-7 items-center justify-center rounded-full ${index <= step || result ? "bg-[#617638] text-white" : "border border-stone-300"}`}>{index < step || result ? <Check className="h-4 w-4" /> : index + 1}</span>{item.short}
            </li>)}
          </ol>
          <p className="mt-8 text-sm text-stone-500">Questions along the way?<br /><a className="underline underline-offset-4" href="mailto:ujmacgillivary@gmail.com?subject=Shanti%20YTT%20200%20Question">Talk to Uriel</a></p>
        </aside>

        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10" aria-label="Training application">
          {mode === "disabled" ? <div className="space-y-4"><h2 className="text-2xl font-bold">Let’s talk about your training</h2><p>Online applications are not available yet. Contact Stephanie to learn more about the program.</p><Button asChild className="gradient-sage text-white"><a href="mailto:stephanie@shantihotyoga.ca">Contact Stephanie</a></Button></div> : result ? <div className="space-y-6 py-6 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-[#617638]" />
            <h2 ref={title} tabIndex={-1} className="scroll-mt-40 text-3xl font-bold outline-none">Thanks, we’ve received your application</h2>
            <p className="leading-relaxed text-stone-600">{result.preview ? "In the finished workflow, your application is shared privately with Uriel and Stephanie, and you receive a confirmation email." : "A confirmation email will follow shortly."}</p>
            {result.preview && <>
              <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Nothing was saved or sent. This is an unpublished preview.</p>
              <div><Button variant="link" onClick={() => { setResult(null); submissionId.current = null; goTo(0); }}>Review the form again</Button></div>
            </>}
          </div> : <>
            <div className="mb-8">
              <div className="mb-4 flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-[#617638]"><span>Step {step + 1} of {steps.length}</span><span>{steps[step].short}</span></div>
              <div className="mb-7 flex gap-2" aria-hidden="true">{steps.map((item, index) => <span key={item.short} className={`h-1 flex-1 rounded-full ${index <= step ? "bg-[#617638]" : "bg-stone-100"}`} />)}</div>
              <h2 ref={title} tabIndex={-1} className="scroll-mt-40 text-2xl font-bold outline-none sm:text-3xl">{steps[step].title}</h2>
              <p className="mt-3 leading-relaxed text-stone-600">{steps[step].description}</p>
            </div>
            {!!Object.values(errors).filter(Boolean).length && <div ref={errorSummary} tabIndex={-1} role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 outline-none">{errors.form || "Please check the highlighted answers before continuing."}</div>}
            <noscript><p className="mb-6 text-sm">This application needs JavaScript. Please enable it, or contact Stephanie using the link on this page.</p></noscript>
            {!formReady && <p role="status" className="mb-6 text-sm text-stone-600">Loading the application…</p>}
            <form method="post" action="/api/ytt-application" onSubmit={submit} className="space-y-8" aria-busy={!formReady || sending}>
              <fieldset disabled={!formReady || sending} className="space-y-8">
                {step === 0 && <><div className="grid gap-6 sm:grid-cols-2">{textField("fullName", "Full name", "name")}{textField("preferredName", "Preferred name", "nickname", "text", true)}</div>{textField("email", "Email address", "email", "email")}{textField("phone", "Phone number", "tel", "tel")}<p className="text-sm text-stone-500">We’ll use these details to follow up on your application.</p></>}
                {step === 1 && <><div className="rounded-xl bg-stone-50 p-5"><p className="text-sm font-semibold">Spring 2027 training dates</p><p className="mt-2 text-sm leading-relaxed">{yttTraining.dates}</p><p className="mt-2 text-sm text-stone-500">Review the full module schedule in the training info package.</p></div>{question("attendance")}{question("immersion", true)}</>}
                {step === 2 && <>{notes("background", "Tell us about your relationship with yoga. How long have you been practicing, and what role does the practice currently play in your life? (2–4 sentences)", true)}{question("support", true, "Select all that apply, or choose to discuss this privately with us.")}{notes("supportNotes", "Notes or details (optional)")}<p className="text-xs leading-relaxed text-stone-500">Share only what you’re comfortable sharing. You can discuss support needs privately with us.</p></>}
                {step === 3 && <>{question("focus")}{question("outcomes", true, "Choose your top 1–2, or select the comprehensive blend on its own.")}</>}
                {step === 4 && <>{question("callTopics", true, "Optional. Select any topics you have questions about, or leave this blank.")}<div className="rounded-xl bg-stone-50 p-5 text-sm leading-relaxed"><p className="font-semibold">What happens next</p><ol className="mt-3 list-decimal space-y-2 pl-5"><li>Uriel and Stephanie receive your application.</li><li>You receive an email confirming we’ve received it.</li></ol><p className="mt-4 text-stone-600">Applying is the first step. It doesn’t reserve a place or require a payment.</p><Button type="button" variant="link" className="mt-2 px-0" onClick={() => goTo(0)}>Review or edit your answers</Button></div>
                  <label className="flex items-start gap-3 text-sm leading-relaxed"><input type="checkbox" required checked={data.applicationConsent} onChange={event => update("applicationConsent", event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#617638]" aria-invalid={!!errors.applicationConsent} /><span>I agree that Shanti may use my answers to process my application and contact me about this training. My answers will be shared with Uriel and Stephanie through Shanti’s application tools.</span></label>{fieldError("applicationConsent")}
                  <label className="flex items-start gap-3 text-sm leading-relaxed text-stone-600"><input type="checkbox" checked={data.marketingConsent} onChange={event => update("marketingConsent", event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#617638]" /><span>Also send me Shanti news and future training updates. (Optional. You can unsubscribe at any time.)</span></label>
                </>}
                <div className="hidden" aria-hidden="true"><label htmlFor="ytt-website">Leave this empty</label><input id="ytt-website" tabIndex={-1} autoComplete="off" value={data.website} onChange={event => update("website", event.target.value)} /></div>
              </fieldset>
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-100 pt-6">
                <Button type="button" variant="ghost" disabled={!formReady || step === 0 || sending} onClick={() => goTo(step - 1)}><ArrowLeft /> Back</Button>
                <Button type="submit" disabled={!formReady || sending} className="gradient-sage h-auto min-h-12 max-w-full whitespace-normal px-6 py-3 text-white hover:opacity-90">{sending ? "Submitting…" : step === 4 ? "Submit application" : "Continue"}{!sending && <ArrowRight className="shrink-0" />}</Button>
              </div>
              {mode === "preview" && <p className="text-center text-xs text-stone-500">Preview mode · Use sample details to try the application.</p>}
            </form>
          </>}
        </section>
      </div>
    </div>
  </div>;
}
