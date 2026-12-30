# Is my application still alive?

A prototype of the Handshake Tracker that tells students what is happening with each application, and says so when one is over.

This is a student project with made-up data. It is not the real Handshake.

## The problem

In February 2026 I applied to an internship on Handshake and waited. People on LinkedIn were hearing back. Handshake just said "Applied", so I couldn't tell if they were still reviewing or if it was over, and I was on edge the whole time. Eleven months later that row still says "Applied" with the same February date. It was never updated and never archived.

Handshake's help center says "Applied" covers applications nobody has read and ones that were already reviewed. The employer side does know the difference, because opening an applicant's profile marks them as reviewed. Students just don't see it.

## What it does

- Shows a real status on each row: Applied, In review, Interviews started, Gone quiet, Role filled, Start date passed.
- Opens a panel with what happened, what it means, and whether that comes from the employer or is a guess from the dates.
- Lets you ask for an update once, or archive what's over in one click (with undo).
- **Skip 2 weeks** moves time forward so you can watch statuses change.
- **Show current Handshake** switches to how the same list looks without this.

## Run it

No build step and nothing to install.

    npm start     # then open http://localhost:8000
    npm test      # checks the status rules

## How I worked with AI

I used Claude. It wrote the code, the made-up data and the first draft of this README. It also looked at my own Tracker page to match the colors, type and spacing. The problem and the reason for picking it are mine.

My rules for the agent: made-up data only, plain words in the copy, and check that Handshake doesn't already do it before building.

One output I kept and three I threw out: Claude suggested four Handshake problems to build for. I dropped not knowing when roles open, losing track of applications on company sites, and having too many jobs to sort. I kept silent applications because it's the one that actually happened to me.

## One choice in the code

Statuses are never saved. `js/signals.js` works them out from a list of dated events and today's date. That means a status can't go stale, which is the bug I'm trying to fix. It also makes "Skip 2 weeks" simple and the rules easy to test.

## Assumptions

- Handshake can use employer activity it already has, like opening an application or marking someone hired.
- Employers are fine with students seeing that activity. The prototype never shows who opened an application or why someone was declined.
- 30 days of silence after the deadline counts as "gone quiet". That number is a guess and should be checked against real data.
- Employers who review outside Handshake would leave less activity here, so the panel says when a status is only a guess.

## How I'd know it works

Fewer students opening the Tracker again and again with nothing new to see, more old applications archived, and more students saying they know where they stand.
