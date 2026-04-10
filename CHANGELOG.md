# Changelog

All notable changes to JobTracker are documented here.
Format: `[version] — date`, followed by a plain-English summary and change list.

---

## [v3.0.2] — 2026-04-10

Setup experience improvement: users can now run `npm install` after cloning instead of needing to know about `setup-libs.sh`. Package.json added with postinstall hook that auto-downloads pdf.js and mammoth.js.

### Changes
- Add `package.json` with postinstall script that runs `setup-libs.sh`
- Update README Quick Start section to use `npm install`
- Add `npm run setup` as an explicit alias

---

## [v3.0.1] — 2026-04-09

Added language toggle to the Interview Prep page. Users can now switch between English and Chinese mid-session without going back to the popup — one click regenerates all AI content (questions, resume analysis, OA prep) in the new language.

### Changes
- Add EN/中 toggle button to Interview Prep page header
- Clicking toggle: saves new language preference, clears prepData cache, triggers full re-analysis in selected language
- Button shows target language (matches popup UX convention)
- Import `setLang` into prep.js

---

## [v3.0.0] — 2026-04-09

Initial public release. Core job tracking, Gmail integration, and full AI interview prep pipeline (JD analysis → structure prediction → question bank → resume match).

### Application Tracking
- One-click save from LinkedIn, Indeed, Glassdoor, Greenhouse, Lever, Workday, eFinancialCareers
- Status pipeline: Saved → Applied → Interviewing → Offer / Rejected
- AI-generated job summary cards (company intro, role summary, skills, highlight)
- Inline edit for company and title fields
- Sort by save date, company, or status group

### Gmail Integration
- OAuth via `chrome.identity` (no password, no server)
- Incremental scanning — only reads emails since last sync
- Auto-detects status changes: applied, interview scheduled, rejection
- Detects new applications from confirmation emails and adds them to list
- Review-before-apply modal with per-item checkboxes

### AI Interview Prep
- **Pass 1**: JD deep analysis (role category, seniority, required skills, culture signals)
- **Pass 2**: Interview structure prediction (rounds, format, timeline) — local logic, no API call
- **Pass 3**: Question bank via 5 parallel Claude calls
  - HR Round: self-intro framework, motivation & logistics questions
  - Behavioral: 6 STAR questions with S/T/A/R hints, resume hooks
  - Technical: 8 questions across 3+ categories, mixed Easy/Medium/Hard
  - Questions to Ask: tailored for recruiter, hiring manager, and team
  - OA Prep: LeetCode recommendations + 3 AI-generated practice problems
- **Pass 4**: Resume match analysis — match score, strengths, gaps, STAR talking points
- Language auto-detection from JD (Chinese / English)
- Result caching per job; Regenerate button to force refresh

### Dashboard
- Stats row: Total · Applied · Interview Rate · Offer Rate · Avg Response Time
- SVG weekly bar chart (8-week / 3-month toggle)
- Pipeline funnel with stage conversion rates
- Needs Follow-up list (applied > 7 days with no update)
- Recent activity feed (last 10 status events)

### Follow-up Reminders
- `chrome.alarms` schedules a 7-day reminder when a job moves to Applied
- Alarm auto-clears when job receives any response (interviewing/offer/rejected)
- Chrome notification fires with company name and follow-up suggestion
- Works for both manual advances and Gmail-detected updates

### Export & Sync
- CSV export (UTF-8 BOM for Excel compatibility)
- Notion database sync (requires integration token + database ID in Settings)

### Resume Upload
- Drag-and-drop or click-to-browse in Settings
- Supports PDF (pdf.js), Word .docx (mammoth.js), plain text
- Extracted text appears in editable textarea before saving
- Requires `npm install` or `bash setup-libs.sh` to download parsing libs

### Multilingual
- Full UI in Simplified Chinese and English
- Toggle in popup header; per-page toggle in Interview Prep
- AI output language follows JD language (auto-detect) or user preference

---

*This file is updated by `npm run release`. See scripts/release.js.*
