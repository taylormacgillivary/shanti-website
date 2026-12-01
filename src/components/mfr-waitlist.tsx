"use client";

import { useId, useState, type FormEvent } from "react";
import { joinMfrWaitlist } from "@/app/actions/mfr-waitlist";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NEWSLETTER_SIGNUP_URL } from "@/lib/newsletter-subscription";

export function MfrWaitlist() {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof joinMfrWaitlist>>>();
  const done = result && result.status !== "error";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setResult(undefined);
    try {
      setResult(await joinMfrWaitlist(form));
    } catch {
      setResult({ status: "error", message: "We couldn’t reach the waitlist. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog onOpenChange={open => { if (open && !busy) setResult(undefined); }}>
      <DialogTrigger asChild>
        <Button className="h-auto min-h-11 max-w-full whitespace-normal rounded-lg bg-stone-900 px-5 py-3 text-white hover:bg-stone-700">
          Training is full, join the waitlist
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md max-h-[90dvh] overflow-y-auto rounded-xl bg-white text-stone-900">
        <DialogHeader>
          <DialogTitle className="pr-5">Myofascial Release Training Waitlist</DialogTitle>
          <DialogDescription>Join the January 2027 waitlist and we’ll email you if a space opens.</DialogDescription>
        </DialogHeader>
        {done ? (
          <div role="status" className="space-y-3">
            <p className="font-semibold">You’re on the waitlist.</p>
            {result.status === "pending" && <p>Confirm your Shanti email subscription using the message in your inbox, then submit this form again.</p>}
            {result.status === "resubscribe" && <p>To receive Shanti emails again, <a className="underline" href={NEWSLETTER_SIGNUP_URL} target="_blank" rel="noreferrer">confirm your subscription</a>, then submit this form again.</p>}
            {result.status === "unavailable" && <p>Mailchimp couldn’t subscribe this address. Contact stephanie@shantihotyoga.ca to update your email.</p>}
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1"><Label htmlFor={id + "-name"}>Name</Label><Input id={id + "-name"} name="name" autoComplete="name" maxLength={100} required /></div>
            <div className="space-y-1"><Label htmlFor={id + "-email"}>Email</Label><Input id={id + "-email"} type="email" name="email" autoComplete="email" maxLength={254} required /></div>
            <input name="website" tabIndex={-1} aria-hidden="true" autoComplete="off" className="hidden" />
            <p className="text-sm text-stone-600">By joining, you’ll also subscribe to Shanti Hot Yoga emails. You can unsubscribe at any time.</p>
            {result?.status === "error" && <p role="alert" className="text-sm text-red-700">{result.message}</p>}
            <Button type="submit" disabled={busy} className="w-full">{busy ? "Joining…" : "Join the waitlist"}</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
