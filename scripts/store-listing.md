# Chrome Web Store Listing Copy

Use this file when filling out the store listing.
Replace [GITHUB_URL] with your actual repo URL.

---

## Category
`Productivity`

## Language
Primary: English (also add Chinese Simplified)

---

## Short Description (max 132 chars)

```
Track job applications, auto-sync Gmail status updates, and get AI interview prep. All data stays local.
```

---

## Detailed Description (paste into store listing)

```
JobTracker turns the chaos of job hunting into a clean, organized pipeline — without sending your data anywhere.

✦ ONE-CLICK SAVE
Save job listings from LinkedIn, Indeed, Glassdoor, Greenhouse, Lever, Workday, and more with one click. JobTracker scrapes the title, company, location, and job description automatically.

✦ GMAIL AUTO-SYNC
Connect Gmail with OAuth (no password, no server) and let JobTracker scan your inbox for application confirmations, interview invites, and rejection emails. Your status board updates automatically.

✦ AI INTERVIEW PREP
For every saved job, get a full interview prep package powered by Claude AI:
• JD analysis — role category, seniority, required skills, culture signals
• Interview structure prediction — expected rounds, format, and timeline
• Question bank — HR, behavioral (STAR framework), technical, and questions to ask
• OA prep — LeetCode problem recommendations + AI-generated practice problems
• Resume match analysis — score, strengths, gaps, and personalized STAR hints

✦ DASHBOARD & ANALYTICS
Track your search progress: application trend chart, pipeline funnel with conversion rates, follow-up reminders for applications with no response after 7 days.

✦ EXPORT
Download all applications as CSV or sync to a Notion database.

✦ PRIVACY FIRST
All data is stored in chrome.storage.local — only on your device. AI calls go directly from your browser to Anthropic's API using your own API key. No JobTracker server. No account. No tracking.

✦ OPEN SOURCE
[GITHUB_URL]

---

SETUP
1. Install the extension
2. Go to Settings → enter your Claude API key (get one free at console.anthropic.com)
3. Optional: configure Gmail sync and resume upload in Settings

REQUIREMENTS
• Claude API key for AI features (free tier available at console.anthropic.com)
• Google OAuth setup for Gmail sync (optional — see Settings for guide)
```

---

## Permission Justifications

When Google asks why you need each permission, use these:

**storage**
> Used to save job application data, user preferences (language, sort order), and AI-generated interview prep content locally on the user's device. No data is sent to any external server.

**activeTab**
> Required to read job listing content from the currently active tab when the user clicks "Save Job". Only activated on user action, never in the background.

**scripting**
> Used to inject a content extraction script into job listing pages (LinkedIn, Indeed, Glassdoor, etc.) to automatically capture job title, company, and description when the user saves a job. Only runs when explicitly triggered by the user.

**identity**
> Used to obtain a Gmail OAuth token via chrome.identity.launchWebAuthFlow for the optional Gmail sync feature. The token is used to call the Gmail REST API to read job-related emails. No email password is ever accessed or stored.

**notifications**
> Used to send a follow-up reminder notification when a job application has received no status update after 7 days. Notifications are only shown for jobs the user has marked as applied.

**alarms**
> Used to schedule the 7-day follow-up reminder alarm after a job is marked as applied. Alarms are cleared automatically when the job status changes.

---

## Screenshots to Take (1280×800 each)

1. **Popup — job list with AI summary expanded** (show company, status timeline, AI summary card with skills and highlight)
2. **Interview Prep — Overview tab** (show Role Profile card, Resume Match Analysis with score, Interview Process rounds)
3. **Interview Prep — Behavioral tab** (show STAR hints and resume hooks)
4. **Interview Prep — OA tab** (show LeetCode recommendations with difficulty badges)
5. **Dashboard** (show stats row, bar chart, pipeline funnel)

---

## Promotional Tile (440×280)

Design suggestion:
- Dark background (#0e1117)
- Large text: "JobTracker" in white, "Tracker" in green (#22c55e)
- Subtitle: "AI Interview Prep · Gmail Sync · Local-First"
- Bottom: small icons for LinkedIn, Gmail, Claude

---

## Privacy Policy

You need to host a privacy policy. Simplest option:
- Create a GitHub Pages site from your repo
- Add a `docs/privacy.md` file with the privacy policy below
- Enable GitHub Pages in repo Settings → Pages → source: main, folder: /docs
- URL will be: https://YOUR_USERNAME.github.io/jobtracker/privacy

Privacy policy content: see docs/privacy.md (to be created)
