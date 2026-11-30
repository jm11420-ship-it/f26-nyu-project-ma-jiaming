# Student Reminder

**Latest mockups** — [Assignment 4 - Simple](https://www.figma.com/design/0SoEjWDAEfPn7mrhA9K1r1/JiamingMa_LandingPage?node-id=15-412)

**Live site** — [Student Reminder](https://jm11420-ship-it.github.io/f26-nyu-project-ma-jiaming/)

## Project Log

### Week 11 — November 23–30, 2026

**Main user story** — As a student, I want to quickly save an event with its date and time so that I can find it again and remember what is coming up.

**Live page** — https://jm11420-ship-it.github.io/f26-nyu-project-ma-jiaming/

**Current status** — The November 30 changes are tested in the local preview. Publishing this version and checking it on GitHub Pages are still pending.

**Self-check**

| Acceptance criterion | Local preview result |
| --- | --- |
| Save a name, date, and time. | Done — the event appears with a confirmation. |
| Stop empty or invalid entries and explain the problem. | Done — messages appear beside the fields. |
| Keep saved events after refreshing. | Done — localStorage saves and restores the list. |

**Punch list results**

- [x] Keep events after refresh (main-story audit).
- [x] Make the priority filter more visible (peer test).
- [x] Show specific date/time errors on Save and Enter (feedback).
- [x] Replace the fixed reminder example and inactive Got it button (page audit).
- Also added default Low, soonest-first order, removal, a collapsed Past events section, and Up next in the empty desktop area.
- **Cut:** closed-page notifications and phone alarm integration. This version shows orange prompts inside the open page, using the device clock. It does not send background notifications.

**Reminder timing** — Low: 30 minutes before. Medium: 60 and 30 minutes before. High: 1 day, 60 minutes, and 30 minutes before. Got it acknowledges that alert; the next scheduled alert can still appear. Opening the page late shows only the latest relevant alert. Times follow the device's local time zone.

**User and situation** — A student wants to record a meeting quickly without setting up a detailed calendar.

**Test tasks**

1. Add tomorrow's 5 PM group meeting as High priority. Refresh and try to find it again.
2. Find high-priority events, then return to all upcoming events.

**What my user test showed** — A classmate saved an event successfully, but needed my hint to find the priority filter. I gave the filter a clearer label and blue background. The classmate did not test refreshing; that result is still untested by a peer. Other feedback led to clearer errors, default Low, and the desktop layout change.

**Implementation checks** — Assisted browser tests passed for save/refresh/reopen, invalid entries, filtering with an unfinished form, duplicate Save clicks, removal, and 375px/1440px layouts. A controlled clock crossed the alert times to check popups, queued events, and Got it after refresh. No uncaught JavaScript errors. These are implementation checks, not another classmate test.

**Changes since Week 4** — Kept the blue/orange colors and simple form. Added the event list for reviewing entries and placed a real Up next card below the desktop introduction. The orange reminder now appears as a popup instead of a fixed example.

**The hardest problem and solution** — Keeping the saved data, filtered list, and reminder prompts consistent. Handlers update the same event array; the page reads that state, while localStorage keeps it after a refresh.

**Next** — Get feedback on this preview, then publish and repeat the checks on the public page. With more time, explore reminders that work after the page is closed.

**AI use** — I discussed the reminder scope with AI and used its help to implement and test storage, local-time alerts, and layout changes.

### Week 10 — November 21, 2026

**Event Plan**

- **User story** — As a student, I want to view reminders by priority so that I can quickly find the important events.
- **The event** — A `change` event on a “Show priority” select. Choosing All, High, Medium, or Low updates the list without another button.
- **State** — New `priorityFilter` starts as `"All"`. Keep the Week 9 reminders and save state.
- **My function** — `matchesPriority(reminder)` takes one reminder and returns `true` if it matches the selected priority or the filter is All; otherwise it returns `false`. `render()` uses the answer.

**What changed** — Added a priority filter and “Showing X of Y reminders.” Following the Week 9 feedback, the form now resets only after a successful save.

**Why redraw on every event** — The handler stores the selected priority, then calls `render()`. Reading the same state keeps the list, count, and save message together when filtering or saving.

**What was hard, and what I tried** — Saving a Low reminder while viewing High can look like a failed save. Added a message explaining that the filter hides it and suggesting All.

**What happened when I tried to break it** — All started with 5 items; High, Medium, and Low showed 2, 2, and 1. Switching kept the unfinished form. Saving High gave 3 of 6; five extra clicks and five Enter presses added nothing. Saving Low while viewing High gave 3 of 7 and the hidden-item message; All showed 7. February 30 and 24:00 were rejected; correcting them to February 29, 2028 and 00:00 saved successfully. Refresh restored 5 examples. At 375px there was no sideways scrolling, and the Console showed no errors.

**What I learned or changed my mind about** — A filter hides items without removing them from the array. Before using the helper in `render()`, its Console checks returned `true` for a match and `false` for a mismatch.

**Question for Joey** — Should the selected filter stay active after saving, or should saving switch back to All?

**Next week's goal** — Keep reminders after a refresh, before adding timed alerts.

**AI use** — I discussed `change`, `event.target.value`, and return values with AI, and used its help to edit and test the code.

### Week 9 — November 14, 2026

**Render Plan**

- **User story** — As a student, I want to save an event and spot it in my list so that I can check that I recorded it correctly.
- **State** — Keep the `reminders` array. `lastSavedReminder` starts as `null`, `saveStatus` as `"idle"`, and date/time errors as empty strings.
- **What changes it** — A valid save adds an item, remembers it, and sets `saveStatus` to `"saved"`. An invalid save sets `"error"`. Editing sets `"idle"`; repeat saves add nothing.
- **What render() draws** — Rebuild the reminder list from `reminders` and show form feedback from the current state.
- **The if inside the loop** — Check whether each item is `lastSavedReminder`; only that item gets “Just added.”
- **What else render() works out** — The actual reminder count and the success/error message.

**What changed** — Added a reminder count and “Just added” on the latest save. `render()` now draws the list and feedback.

**Patching vs. rendering** — Before, Save appended one item and changed messages directly. Now it updates the array and state, then `render()` rebuilds the list and feedback from them.

**What was hard, and what I tried** — Kept number formatting before the form input handler, which switches to `idle` before rendering. This keeps new typing from being cleared.

**What happened when I tried to break it** — Started with 5 items and no marker. Button and Enter saves gave 6, then 7, with one marker on the latest item. Ten repeated clicks and ten Enter presses added nothing. Empty fields, February 30, and 24:00 were rejected. Starting the next date kept its first digit. I added a space between the title and marker after checking their text. At 375px, saving worked without sideways scrolling. Refresh returned to 5 examples; Console had no errors.

**What I learned or changed my mind about** — The count should come from the list. Clearing and redrawing keeps it in agreement with the items.

**Question for Joey** — Is marking the most recently saved reminder enough confirmation for this flow?

**Next week's goal** — Keep reminders after a refresh, before adding timed alerts.

**AI use** — I discussed state and rendering with AI and used its help to edit and check the code.

### Week 8 — November 4, 2026

**State Plan**

- **User story** — As a student, I want to save an event quickly and check it in my list.
- **State** — `reminderSaved` remembers whether saving succeeded.
- **Initial value** — `false`.
- **Changes** — A valid save sets it to `true`; editing the form resets it to `false`.
- **Visible result** — A new list entry and success message, or an error message.
- **If/else** — Add a valid reminder; otherwise ask for corrections.

This first version keeps new reminders on the current page. Refreshing returns to the five examples.

**What changed** — Save adds a reminder, shows confirmation, and clears the form.

**What was hard, and what I tried** — Enter could skip the input checks, so the submit handler now checks the values too.

**Testing** — The page starts with five examples. A valid save adds one entry; empty fields and invalid dates/times are rejected. Repeated clicks add no duplicates. Enter and mobile-width checks passed.

**What I learned** — The state variable and visible page need separate updates.

**Question for Joey** — Should reminders stay after a refresh before I add timed alerts?

**Next week's goal** — Decide how reminders should remain available after a refresh.

**AI use** — Through discussion with AI, I learned how to use a form’s submit event, check user input, and update the page using a state variable and if/else.

## Weekly update - October 30, 2026

- Used Grid for the page, introduction/form section, and upcoming-reminders section. Each reminder aligns its name, date/time, and priority.
- Used Flexbox for the priority options inside the form grid.
- Followed the A4 desktop layout: introduction beside the form, with Date and Time sharing a row. Below 768px, these areas stack.
- Kept the list added in Assignment 6. It gives users a place to review events without adding more settings to the form. Editing is not implemented yet.
- Checked 375px and 1440px, plus the 767/768px breakpoint: no horizontal overflow, controls at least 48px tall, and numeric date/time formatting still works.
- The saved and reminder states remain static examples below the list, rather than A4's dialogs. Saving and timed reminders are still not connected.

## Weekly update - October 25, 2026

- Added five reminders generated with JavaScript. Each shows an event name, date, time, and priority.
- Kept the existing colors, fonts, and spacing.
- Challenge: keeping the generated content consistent with the existing page. The new items use the same heading font and simple separators.
- Open question: how many reminders should Medium priority send?
- Next week: plan how the Save reminder button will add a new event to the list.

## Data and HTML generation

The `reminders` array contains five example student events. Each object has `title`, `date`, `time`, and `priority`, matching the information in the form. The dates are demonstration data, not an actual class schedule.

`render()` clears `reminder-list` and loops through `reminders`. `matchesPriority(reminder)` decides which items to show; the latest save gets “Just added.” It also computes the visible and total counts and shows form feedback. Saving or filtering changes state, then calls `render()`. The page calls it once at startup too.

## Structure Audit — October 26, 2026

All sections are present. Headings, fonts, colors, and the five example reminders display correctly. No console errors were found.

**Fixed today:**
- Added the section list at the top of index.html.
- Made date/time inputs English-only, with automatic separators and basic error checks.

**Layout follow-up:**
- [x] October 30: placed the introduction beside the form and Date and Time on one row on desktop.

**One thing I couldn't figure out:**
- How to keep the browser's date/time picker in English. For now, I use text inputs instead of the native inputs recommended in the feedback.
