import { z } from "zod";

export const yttTraining = {
  id: "ytt-200-spring-2027",
  name: "200-Hour Yoga Teacher Training",
  dates: "April 2–9 · April 16–30 · April 30–May 2, 2027",
  tag: "YTT 200 Spring 2027 - Applied",
};

export const yttQuestions = {
  attendance: {
    title: "Are you able to attend all classroom dates and live sessions?",
    options: [
      { value: "available", label: "Yes, I have reviewed all module dates/times and can commit fully." },
      { value: "conflict", label: "I have a potential conflict on one of the dates and would like to discuss options." },
    ],
  },
  immersion: {
    title: "What excites you most about diving deep into a focused immersion like this?",
    options: [
      { value: "momentum", label: "Building real momentum and staying in the groove without having to 'restart' every month." },
      { value: "certification", label: "Getting fully certified and ready to teach in weeks rather than over a year." },
      { value: "integration", label: "The muscle memory and deeper somatic integration of consecutive practice days." },
      { value: "community", label: "The strong community, connection, and accountability of moving through an immersion together." },
      { value: "all", label: "All of the above." },
      { value: "other", label: "Other" },
    ],
  },
  support: {
    title: "Is there anything we should know to best support you in the classroom?",
    options: [
      { value: "none", label: "None at this time — I feel ready for the physical and classroom demands." },
      { value: "modifications", label: "I have an active or past injury/physical consideration and will need modifications." },
      { value: "learning", label: "I have specific learning preferences or neurodivergent accommodations (e.g. visual demos, written notes, extra processing time)." },
      { value: "health", label: "I am navigating chronic illness, fatigue, or pregnancy/postpartum considerations." },
      { value: "private", label: "I'd prefer to discuss this privately with the Shanti team." },
    ],
  },
  focus: {
    title: "Which statement best reflects your current focus?",
    options: [
      { value: "teach", label: "I plan to actively teach public classes, private clients, or corporate wellness upon graduation." },
      { value: "personal", label: "I am taking this solely to deepen my personal practice and self-study (no desire to teach)." },
      { value: "undecided", label: "Undecided — personal growth comes first, but I want to keep the door open to teaching." },
      { value: "wellness", label: "I already work in another wellness or movement field and want to integrate yoga into my work." },
      { value: "other", label: "Other" },
    ],
  },
  outcomes: {
    title: "What is the primary outcome or shift you want to walk away with after this month?",
    options: [
      { value: "confidence", label: "The practical confidence and voice to sequence, cue, and lead safe, inspiring yoga classes." },
      { value: "anatomy", label: "Deepened functional anatomy, alignment principles, and biomechanics for safe movement." },
      { value: "philosophy", label: "Richer understanding of yoga philosophy, ethics, breathwork (pranayama), and meditation." },
      { value: "transformation", label: "Personal transformation, renewed vitality, and an established daily home practice." },
      { value: "business", label: "Practical business skills, marketing guidance, and mentorship to launch my teaching career." },
      { value: "all", label: "A comprehensive blend of personal and professional growth." },
      { value: "other", label: "Other" },
    ],
  },
  callTopics: {
    title: "Do you have any questions about the training?",
    options: [
      { value: "curriculum", label: "Detailed daily schedule, curriculum breakdown, and required reading/homework." },
      { value: "tuition", label: "Tuition payment plans, installment schedules, and registration deadlines." },
      { value: "teaching", label: "Teaching readiness, practicum opportunities, and post-grad support to start teaching." },
      { value: "support", label: "Personal accommodations, health considerations, or scheduling questions." },
      { value: "ready", label: "Everything is clear — I have no questions at this time." },
      { value: "other", label: "Other" },
    ],
  },
} as const;

export type YttQuestionKey = keyof typeof yttQuestions;

const text = z.string().trim().max(2000, "Please keep your answer under 2,000 characters.");
function choice(key: YttQuestionKey) {
  return z.string().refine(value => yttQuestions[key].options.some(option => option.value === value), "Please choose an answer.");
}
function choices(key: YttQuestionKey, max = 10) {
  return z.array(choice(key)).min(1, "Please choose at least one answer.").max(max, `Please choose no more than ${max} answers.`)
    .refine(values => new Set(values).size === values.length, "Please remove duplicate answers.");
}

export const yttApplicationFields = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
  preferredName: z.string().trim().max(80).default(""),
  email: z.string().trim().email("Please enter a valid email address.").max(254).transform(value => value.toLowerCase()),
  phone: z.string().trim().min(7, "Please enter your phone number.").max(40).refine(value => /^[+\d\s().-]+$/.test(value) && value.replace(/\D/g, "").length >= 7, "Please enter a valid phone number."),
  attendance: choice("attendance"),
  immersion: choices("immersion"),
  immersionOther: text.default(""),
  background: text.min(10, "Please tell us a little about your yoga practice."),
  support: choices("support"),
  supportNotes: text.default(""),
  focus: choice("focus"),
  focusOther: text.default(""),
  outcomes: choices("outcomes", 2),
  outcomesOther: text.default(""),
  // Keep legacy field names so existing private ledger records remain compatible.
  callTopics: z.array(choice("callTopics")).max(10).refine(values => new Set(values).size === values.length, "Please remove duplicate answers.").default([]),
  callTopicsOther: text.default(""),
  applicationConsent: z.literal(true, { errorMap: () => ({ message: "Please confirm we may use your answers to process your application." }) }),
  marketingConsent: z.boolean().default(false),
  website: z.string().max(0, "Unable to submit this application.").default(""),
});

export const yttApplicationSchema = yttApplicationFields.superRefine((data, ctx) => {
  for (const key of ["immersion", "focus", "outcomes", "callTopics"] as const) {
    const values = typeof data[key] === "string" ? [data[key]] : data[key];
    const otherKey = `${key}Other` as const;
    if (values.includes("other") && !data[otherKey]) {
      ctx.addIssue({ code: "custom", path: [otherKey], message: "Please add a few words for 'Other'." });
    }
  }
  for (const [key, exclusive] of [["immersion", "all"], ["support", "none"], ["support", "private"], ["outcomes", "all"], ["callTopics", "ready"]] as const) {
    if (data[key].includes(exclusive) && data[key].length > 1) {
      ctx.addIssue({ code: "custom", path: [key], message: "Please choose this answer on its own." });
    }
  }
});

export const yttSubmissionSchema = z.object({
  submissionId: z.string().uuid(),
  application: yttApplicationSchema,
});

export type YttApplication = z.infer<typeof yttApplicationSchema>;

export function readableAnswers(data: YttApplication) {
  return Object.fromEntries(Object.entries(yttQuestions).map(([key, question]) => {
    const answer = data[key as YttQuestionKey];
    const values = Array.isArray(answer) ? answer : [answer];
    return [key, values.map(value => question.options.find(option => option.value === value)?.label).join("\n")];
  }));
}
