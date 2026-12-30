import { applications, START_DAY, LAST_DAY } from "./data.js";
import { getSignal, eventsSoFar, addDays, shortDate } from "./signals.js";

const $ = (id) => document.getElementById(id);
const state = { today: START_DAY, tab: "All", query: "", sort: "updated", asc: false, before: false, changed: new Set() };

// ---------- static page parts ----------
const LINKS = [
  ["Home", "M3 9l6-6 6 6v7H3z"], ["Jobs", "M3 16V4h6v12M9 8h6v8H2M5 7h2M5 10h2M12 11v2", "on"], ["Career center", "M1 7l8-4 8 4-8 4zM4 9v4c3 2 7 2 10 0"],
  ["Inbox", "M2 7l7-5 7 5v8H2zM2 7l7 5 7-5", "gap"], ["Events", "M3 4h12v11H3zM3 7h12M6 2v3M12 2v3"], ["People", "M7 8a3 3 0 100-6 3 3 0 000 6zM1 16c0-7 12-7 12 0M12 3c3 0 3 5 0 5M15 15c0-2-1-4-2-4"],
  ["Employers", "M4 4h10v12H4zM7 4V2h4v2M7 13c0-3 4-3 4 0M9 9V8"], ["Feed", "M3 5h12v8H3zM3 2h12M3 16h12"],
];
$("side-links").innerHTML = LINKS.map(([name, d, cls = ""]) =>
  `<li class="${cls}"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="${d}"/></svg>${name}</li>`).join("");

// ---------- helpers ----------
const TABS = {
  All: () => true,
  Active: (s) => ["applied", "review", "interviews", "interviewing"].includes(s.key),
  "Gone quiet": (s) => s.key === "quiet",
  Interviewing: (s) => s.key === "interviewing",
  Over: (s) => ["over", "declined"].includes(s.key),
  Archived: null,
};
const OLD_LABELS = { interviewing: "Interviewing", declined: "Declined" };
const oldDate = ({ app, signal }) => (OLD_LABELS[signal.key] ? signal.updated : app.events[0].date);
const EVENT_TEXT = {
  applied: "You applied", reviewing: "Employer started reading applications", opened: "Employer opened your application",
  interviews: "First interviews were booked", filled: "Role was filled", invited: "You were invited to interview",
  declined: "Employer declined your application", followup: "You sent a follow-up",
};
const ORDER = ["interviewing", "interviews", "review", "applied", "quiet", "over", "declined"];
const signalOf = (app) => getSignal(app, state.today);
const isDone = (app) => TABS.Over(signalOf(app));
const tile = (app) => `<span class="tile" style="background:${app.color}" aria-hidden="true">${app.company[0]}</span>`;

let toastTimer;
function toast(text, undo) {
  clearTimeout(toastTimer);
  $("toast").textContent = text;
  if (undo) {
    const button = Object.assign(document.createElement("button"), { textContent: "Undo" });
    button.onclick = () => { undo(); $("toast").textContent = ""; render(); };
    $("toast").append(button);
  }
  toastTimer = setTimeout(() => ($("toast").textContent = ""), 7000);
}
function archive(apps) {
  apps.forEach((a) => (a.archived = true));
  toast(apps.length === 1 ? `${apps[0].company} archived` : `${apps.length} applications archived`,
    () => apps.forEach((a) => (a.archived = false)));
}

// ---------- tracker ----------
function visibleApps() {
  const rows = applications.map((app) => ({ app, signal: signalOf(app) })).filter(({ app, signal }) => {
    if (!`${app.company} ${app.role}`.toLowerCase().includes(state.query)) return false;
    if (state.before) return true;
    return state.tab === "Archived" ? app.archived : !app.archived && TABS[state.tab](signal);
  });
  const dir = state.asc ? 1 : -1;
  const updated = (row) => (state.before ? oldDate(row) : row.signal.updated);
  return rows.sort((a, b) => state.sort === "updated"
    ? dir * updated(a).localeCompare(updated(b))
    : -dir * (ORDER.indexOf(a.signal.key) - ORDER.indexOf(b.signal.key)));
}

function row({ app, signal }) {
  const old = OLD_LABELS[signal.key];
  const status = state.before
    ? `<span class="pill ${old ? signal.key : ""}">${old ?? "Applied"}</span>`
    : `<span class="pill ${signal.key}">${signal.label}</span><small>${signal.detail}</small>`;
  const date = state.before ? oldDate({ app, signal }) : signal.updated;
  const dot = !state.before && state.changed.has(app.id) ? `<span class="new"></span><span class="vh">Changed</span>` : "";
  const name = state.before ? `<span class="cut">${app.company}</span>` : `<button data-open="${app.id}">${app.company}</button>`;
  return `<tr ${state.before ? "" : `data-row="${app.id}"`}>
    <td><div class="co">${tile(app)}${name}${dot}</div></td>
    <td class="role cut">${app.role}</td><td class="date">${shortDate(date)}</td>
    <td class="loc cut">${app.location}</td><td class="st"><div class="state">${status}</div></td></tr>`;
}

function sortHead(key, label) {
  const on = state.sort === key;
  return `<th scope="col" ${on ? `aria-sort="${state.asc ? "ascending" : "descending"}"` : ""} style="width:${key === "updated" ? "14%" : "34%"}">
    <button data-sort="${key}">${label} <span aria-hidden="true">${on ? (state.asc ? "↑" : "↓") : "↕"}</span></button></th>`;
}

function render() {
  const live = applications.filter((a) => !a.archived);
  const done = live.filter(isDone);
  const rows = visibleApps();

  $("total").innerHTML = state.before ? `<b>${applications.length}</b> total`
    : `<b>${live.length}</b> total, <b>${live.filter((a) => TABS.Active(signalOf(a))).length}</b> still active`;
  $("notice").innerHTML = state.before || !done.length || state.tab === "Archived" ? "" : `<div class="notice">
    <p>${done.length === 1 ? `${done[0].company} is over. You can stop waiting on it.` : `${done.length} of these are over. You can stop waiting on them.`}</p>
    <button class="btn" data-archive-done>Archive ${done.length === 1 ? "it" : done.length === 2 ? "both" : `all ${done.length}`}</button></div>`;

  const tabs = state.before ? ["All"] : Object.keys(TABS);
  $("tabs").innerHTML = tabs.map((t) => `<button data-tab="${t}" aria-pressed="${state.before || t === state.tab}">${t}</button>`).join("");

  $("list").innerHTML = rows.length ? `<table><thead><tr>
      <th scope="col" style="width:19%">Company</th><th scope="col">Role</th>${sortHead("updated", "Updated")}
      <th scope="col" style="width:13%">Location</th>${sortHead("status", "Status")}</tr></thead>
      <tbody>${rows.map(row).join("")}</tbody></table>`
    : `<div class="empty"><h2>Nothing here</h2><p>${state.query ? "Try a different search." : state.tab === "Archived" ? "Applications you archive will show up here." : "No applications have this status right now."}</p></div>`;

  $("day").textContent = shortDate(state.today);
  const atEnd = state.today >= LAST_DAY;
  $("skip").textContent = atEnd ? "Start over" : "Skip 2 weeks";
  $("compare").setAttribute("aria-pressed", state.before);
  $("compare").textContent = state.before ? "Show my version" : "Show current Handshake";
}

// ---------- details panel ----------
let openApp;
function renderPanel(writing = false) {
  const app = openApp, signal = signalOf(app), events = eventsSoFar(app, state.today);
  const sent = events.some((e) => e.type === "followup");
  const canFollowUp = !sent && ["review", "interviews", "quiet"].includes(signal.key);
  const timeline = events.map((e) => ({ text: EVENT_TEXT[e.type], date: e.date }));
  timeline.push({ text: "Applications close", date: app.deadline }, { text: "Internship starts", date: app.starts });
  timeline.sort((a, b) => a.date.localeCompare(b.date));

  $("panel").innerHTML = `<button class="close" data-close aria-label="Close">×</button>${tile(app)}
    <h2 id="panel-title">${app.role}</h2><p class="sub">${app.company}, ${app.location}</p>
    <div class="verdict"><span class="pill ${signal.key}">${signal.label}</span><p>${signal.meaning}</p>
      <p class="sub">${signal.source === "employer" ? "From what the employer did on Handshake." : "Our best guess from the dates. The employer hasn't said."}</p></div>
    ${writing ? `<h3><label for="note">Your follow-up</label></h3>
      <textarea id="note">Hi, I applied for the ${app.role} role on ${shortDate(app.events[0].date)} and I'm still interested. Are you still reviewing applications? Thanks, Sam</textarea>
      <div class="acts"><button class="btn dark" data-send>Send</button><button class="btn" data-cancel>Cancel</button></div>`
    : `<div class="acts" style="margin-top:16px">
      ${canFollowUp ? `<button class="btn dark" data-write>Ask for an update</button>` : ""}
      ${app.archived ? `<button class="btn" data-restore>Move back to tracker</button>`
        : isDone(app) || signal.key === "quiet" ? `<button class="btn ${canFollowUp ? "" : "dark"}" data-archive>Archive</button>` : ""}</div>`}
    <h3>What has happened</h3>
    <ol class="time">${timeline.map((e) => `<li class="${e.date > state.today ? "next" : ""}"><span>${e.text}</span><time datetime="${e.date}">${shortDate(e.date)}</time></li>`).join("")}</ol>
    ${isDone(app) ? "" : `<label class="notify"><input type="checkbox" data-notify ${app.notify ? "checked" : ""}>Tell me when this changes</label>`}`;
}
function openPanel(id) {
  openApp = applications.find((a) => a.id === id);
  state.changed.delete(id);
  renderPanel();
  $("panel").showModal();
}
$("panel").addEventListener("close", () => {
  render();
  (document.querySelector(`[data-open="${openApp.id}"]`) ?? $("main")).focus();
});
$("panel").addEventListener("click", ({ target }) => {
  const d = target.dataset;
  if (target === $("panel") || "close" in d) return $("panel").close();
  if ("write" in d) { renderPanel(true); $("note").focus(); }
  if ("cancel" in d) { renderPanel(); $("panel").querySelector("[data-write]").focus(); }
  if ("send" in d) {
    if (!$("note").value.trim()) return $("note").focus();
    openApp.events.push({ type: "followup", date: state.today });
    $("panel").close();
    toast(`Follow-up sent to ${openApp.company} (pretend, nothing left this page)`);
  }
  if ("archive" in d) { archive([openApp]); $("panel").close(); }
  if ("restore" in d) { openApp.archived = false; $("panel").close(); toast(`${openApp.company} is back in your tracker`); }
});
$("panel").addEventListener("change", ({ target }) => { if ("notify" in target.dataset) openApp.notify = target.checked; });

// ---------- page events ----------
$("main").addEventListener("click", ({ target }) => {
  const button = target.closest("button"), d = button?.dataset ?? {};
  if (d.tab) { state.tab = d.tab; render(); document.querySelector(`[data-tab="${d.tab}"]`).focus(); }
  else if (d.sort) {
    state.asc = state.sort === d.sort ? !state.asc : false;
    state.sort = d.sort; render(); document.querySelector(`[data-sort="${d.sort}"]`).focus();
  } else if ("archiveDone" in d) { archive(applications.filter((a) => !a.archived && isDone(a))); render(); $("main").focus(); }
  else { const tr = target.closest("[data-row]"); if (tr) openPanel(Number(tr.dataset.row)); }
});
$("search").addEventListener("input", (e) => { state.query = e.target.value.trim().toLowerCase(); render(); });
$("compare").addEventListener("click", () => { state.before = !state.before; render(); });
$("skip").addEventListener("click", () => {
  if (state.today >= LAST_DAY) return location.reload();
  const before = new Map(applications.map((a) => [a.id, signalOf(a).label]));
  state.today = addDays(state.today, 14);
  const changed = applications.filter((a) => !a.archived && a.notify && signalOf(a).label !== before.get(a.id));
  state.changed = new Set(changed.map((a) => a.id));
  toast(changed.length ? `${changed.length} changed: ${changed.map((a) => a.company).join(", ")}` : "Two weeks passed. Nothing changed.");
  render();
});

render();
