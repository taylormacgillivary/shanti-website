"use server";

import { z } from "zod";
import { tagSignup } from "@/lib/mailchimp";

const signup = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100, "Enter a name under 101 characters."),
  email: z.string().trim().max(254).email("Enter a valid email address.").toLowerCase(),
});

export async function joinMfrWaitlist(form: FormData) {
  const retry = { status: "error" as const, message: "We couldn’t finish your signup. Please try again or email stephanie@shantihotyoga.ca." };
  if (!(form instanceof FormData) || form.get("website")) return retry;
  const data = signup.safeParse({ name: form.get("name"), email: form.get("email") });
  if (!data.success) return { status: "error" as const, message: data.error.issues[0].message };

  const listId = process.env.MAILCHIMP_NEWSLETTER_AUDIENCE_ID;
  const url = process.env.MFR_WAITLIST_SHEET_URL;
  const token = process.env.MFR_WAITLIST_SHEET_TOKEN;
  if (!listId || !url || !token) return retry;
  try {
    const { name, email } = data.data;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, token }),
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok || (await response.json()).ok !== true) throw Error("Sheet write failed");

    const [firstName, ...rest] = name.split(/\s+/);
    const status = await tagSignup({ listId, tag: "MFR 2027 Waitlist", email, firstName, lastName: rest.join(" ") });
    if (status === "requested" || status === "already-requested") return { status: "joined" as const };
    return { status };
  } catch {
    console.error("MFR waitlist signup did not finish");
    return retry;
  }
}
