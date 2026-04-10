# Roadmap

This document tracks what's done, what's in progress, and what's coming next.
Updated semi-automatically — run `npm run release` after each session.

---

## ✅ Shipped (v3.0)

**Core Tracking**
- [x] One-click job save from 7+ job sites
- [x] Status pipeline (Saved → Applied → Interviewing → Offer / Rejected)
- [x] AI job summary cards
- [x] Inline edit (company, title)
- [x] Sort and filter

**Gmail Integration**
- [x] OAuth via chrome.identity (no password)
- [x] Incremental scanning (only new emails since last sync)
- [x] Auto status updates from email content
- [x] Auto-detect new applications from confirmation emails

**AI Interview Prep**
- [x] JD analysis (role category, seniority, skills, culture signals)
- [x] Interview structure prediction (rounds, format, timeline)
- [x] Question bank: HR, Behavioral (STAR), Technical, Questions to Ask
- [x] OA prep: LeetCode recommendations + AI-generated practice problems
- [x] Resume match analysis (score, strengths, gaps, STAR hooks)
- [x] EN / 中 language toggle on prep page

**Dashboard**
- [x] Stats: total, applied, interview rate, offer rate, avg response time
- [x] Weekly application trend (SVG bar chart)
- [x] Pipeline funnel with conversion rates
- [x] Needs Follow-up list (overdue applications)
- [x] Recent activity feed

**Reminders & Export**
- [x] 7-day follow-up reminder (chrome.alarms + notifications)
- [x] CSV export
- [x] Notion database sync
- [x] Resume upload: PDF, Word (.docx), plain text

---

## 🚧 In Progress / Immediate Next

- [ ] **Chrome Web Store publishing** — biggest single lever for installs, $5 one-time fee
- [ ] **Demo Mode** — pre-loaded sample jobs + pre-generated Interview Prep, no API key needed to experience the product
- [ ] **README hero rewrite** — one GIF, one value proposition, trust signals at top
- [ ] **Gmail setup visual guide** — one-page annotated screenshot guide

---

## 📋 Planned (near-term)

**Product**
- [ ] "Share Your Prep" card — one-click generate a shareable image (company, match score, top skills) for social posting
- [ ] Notes field per job application
- [ ] More job sites: ZipRecruiter, Wellfound (AngelList), Handshake
- [ ] Application search / filter by keyword

**Growth**
- [ ] Initial launch posts: Reddit (r/cscareerquestions), 小红书, Hacker News Show HN
- [ ] Screenshots in README (Dashboard, Interview Prep, Gmail sync modal)
- [ ] Privacy page / FAQ (why Gmail permission? what data is read?)

---

## 💡 Backlog (evaluate later)

- [ ] Firefox extension support
- [ ] Export to Notion as full page (not just database row)
- [ ] Export to Google Sheets
- [ ] Recruiter contact tracking per job
- [ ] Application analytics: avg time-to-response by company size, industry
- [ ] Follow-up email template generator
- [ ] Interview scheduler (sync to Google Calendar)
- [ ] Hosted / managed version (SaaS tier — Bring Your Own Key → managed key)

---

## 🧭 Vision

JobTracker should be the tool every job seeker installs on day one of their search and still uses on the day they sign their offer. Local-first, privacy-respecting, and smart enough to reduce the cognitive load of managing 50+ applications across dozens of companies — without requiring any cloud account or monthly subscription.

---

*Last updated: 2026-04-10 · Update manually or via `npm run release`*
