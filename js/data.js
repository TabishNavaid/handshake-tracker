// Every company, role and date here is made up.
// event types: applied, opened, reviewing, interviews, filled, invited, declined, followup

export const START_DAY = "2026-03-02";
export const LAST_DAY = "2026-06-08";

const ev = (type, date) => ({ type, date });
const app = (id, company, color, role, location, deadline, starts, events) =>
  ({ id, company, color, role, location, deadline, starts, events, archived: false, notify: true });

export const applications = [
  app(1, "Pinecast", "#1f5fbf", "Software Engineering Intern", "Remote", "2026-02-22", "2026-06-01",
    [ev("applied", "2026-02-02"), ev("reviewing", "2026-02-09"), ev("opened", "2026-02-10"), ev("interviews", "2026-02-27"), ev("filled", "2026-04-08")]),
  app(2, "Fernway Labs", "#1d6b4f", "Front End Intern", "Portland, OR", "2026-03-13", "2026-06-08",
    [ev("applied", "2026-02-20"), ev("reviewing", "2026-02-24"), ev("opened", "2026-02-26"), ev("invited", "2026-03-12")]),
  app(3, "Loomhouse", "#b4492d", "Product Design Intern", "Chicago, IL", "2026-01-16", "2026-06-15",
    [ev("applied", "2026-01-11"), ev("reviewing", "2026-01-19"), ev("opened", "2026-01-21")]),
  app(4, "Tidewell Health", "#0f7c8a", "Data Analytics Intern", "Boston, MA", "2026-03-20", "2026-06-01",
    [ev("applied", "2026-02-27"), ev("reviewing", "2026-03-23"), ev("opened", "2026-03-25"), ev("interviews", "2026-04-09"), ev("declined", "2026-04-22")]),
  app(5, "Brightcart", "#7a3fb0", "Full Stack Intern", "Remote", "2026-01-30", "2026-06-01",
    [ev("applied", "2026-01-14"), ev("reviewing", "2026-02-01"), ev("filled", "2026-02-24")]),
  app(6, "Copperline Energy", "#8a5a12", "IT Intern", "Denver, CO", "2026-02-27", "2026-05-25",
    [ev("applied", "2026-02-18"), ev("reviewing", "2026-02-26")]),
  app(7, "Marlow & Finch", "#28324a", "Business Analyst Intern", "New York, NY", "2025-12-12", "2026-06-01",
    [ev("applied", "2025-12-04")]),
  app(8, "Studio Halfmoon", "#c03a6b", "Spring Web Assistant", "Seattle, WA", "2026-01-09", "2026-02-16",
    [ev("applied", "2025-12-19"), ev("reviewing", "2026-01-12")]),
];
