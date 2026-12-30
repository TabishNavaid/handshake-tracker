// Works out what is happening with an application from its dated events.
// Nothing here is stored: the same events and the same day always give the same answer.

const DAY = 86400000;
export const QUIET_AFTER_DAYS = 30;

export const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
export const addDays = (date, n) => new Date(Date.parse(date) + n * DAY).toISOString().slice(0, 10);
export const shortDate = (date) =>
  new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const EMPLOYER_EVENTS = ["opened", "reviewing", "interviews", "filled", "invited", "declined"];

export const eventsSoFar = (app, today) =>
  app.events.filter((e) => e.date <= today).sort((a, b) => a.date.localeCompare(b.date));

export function getSignal(app, today) {
  const events = eventsSoFar(app, today);
  const find = (type) => events.findLast((e) => e.type === type);
  const lastEmployer = events.findLast((e) => EMPLOYER_EVENTS.includes(e.type));
  const updated = events.at(-1).date;
  const make = (key, label, detail, meaning, source) => ({ key, label, detail, meaning, source, updated });

  const declined = find("declined");
  if (declined)
    return make("declined", "Declined", shortDate(declined.date),
      "The employer decided not to move forward. You can stop waiting on this one.", "employer");

  const invited = find("invited");
  if (invited)
    return make("interviewing", "Interviewing", `Invited ${shortDate(invited.date)}`,
      "The employer wants to talk to you. Check your inbox for times.", "employer");

  const filled = find("filled");
  if (filled)
    return make("over", "Role filled", shortDate(filled.date),
      "Someone was hired for this role. It's over, and you can stop checking.", "employer");

  if (app.starts <= today)
    return make("over", "Start date passed", shortDate(app.starts),
      "This internship has already started. The employer never closed it, but it's very likely over.", "dates");

  // Silence only counts once the deadline is behind us. Many teams wait for it before reading anything.
  const quietSince = [app.deadline, lastEmployer?.date ?? ""].sort().at(-1);
  const quietDays = daysBetween(quietSince, today);
  if (quietDays >= QUIET_AFTER_DAYS)
    return make("quiet", "Gone quiet", `${plural(Math.floor(quietDays / 7), "week")} of silence`,
      `Nobody has touched applications for this role since ${shortDate(quietSince)}. It may not be over, but don't hold a spot for it.`, "dates");

  const interviews = find("interviews");
  if (interviews)
    return make("interviews", "Interviews started", shortDate(interviews.date),
      "Some applicants have been invited to interview. You haven't been turned down, and invites can still go out.", "employer");

  const opened = find("opened");
  if (opened)
    return make("review", "In review", `Opened ${shortDate(opened.date)}`,
      "The employer has opened your application and is still working through the list.", "employer");

  if (find("reviewing"))
    return make("applied", "Applied", "Yours not opened yet",
      "The employer has started reading applications but hasn't reached yours.", "employer");

  return make("applied", "Applied", "Review hasn't started",
    app.deadline >= today
      ? `Applications are open until ${shortDate(app.deadline)}. Silence is normal right now.`
      : "The deadline passed recently and nobody has started reading yet. It's too early to worry.", "dates");
}
