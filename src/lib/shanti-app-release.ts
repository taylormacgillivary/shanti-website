const publishTimes = {
  guide: Date.parse("2026-12-14T00:01:00-04:00"),
  homepage: Date.parse("2026-12-14T06:00:00-04:00"),
};

export function isShantiAppPublished(section: keyof typeof publishTimes) {
  return process.env.VERCEL_ENV === "preview"
    || process.env.NODE_ENV === "development"
    || Date.now() >= publishTimes[section];
}
