# Privacy Policy — JobTracker

*Last updated: 2026-04-10*

## Summary

JobTracker stores all your data locally in your browser. We have no server, no account system, and we never see your data.

## Data We Store (locally only)

| Data | Where | Purpose |
|---|---|---|
| Job application records | `chrome.storage.local` | Display and manage your applications |
| Gmail OAuth token | `chrome.storage.local` | Read job-related emails on your behalf |
| Claude API key | `chrome.storage.local` | Make AI requests directly from your browser |
| Resume text | `chrome.storage.local` | Personalize AI interview prep |
| Language preference | `chrome.storage.local` | Remember your UI language |

All of the above is stored **only on your device**. It is never transmitted to any JobTracker server (there is none).

## Third-Party Services

**Anthropic (Claude API)**
When you use AI features, your job description and resume text are sent directly from your browser to Anthropic's API using your own API key. This request goes from your device to Anthropic — not through any JobTracker server. See [Anthropic's privacy policy](https://www.anthropic.com/privacy).

**Google Gmail API**
When you use Gmail sync, JobTracker uses OAuth 2.0 (via `chrome.identity`) to request read-only access to your Gmail. Your email password is never accessed or stored. Gmail data is read, analyzed locally, and used only to update your job status board. See [Google's privacy policy](https://policies.google.com/privacy).

## Permissions We Request

| Permission | Why |
|---|---|
| `storage` | Save your job data locally |
| `activeTab` | Read job listing content when you click Save Job |
| `scripting` | Extract job details from listing pages |
| `identity` | Gmail OAuth flow (optional feature) |
| `notifications` | Follow-up reminders after 7 days |
| `alarms` | Schedule follow-up reminders |

## Data Deletion

To delete all JobTracker data: go to `chrome://extensions` → remove JobTracker. All `chrome.storage.local` data is deleted automatically.

## Open Source

JobTracker is open source. You can inspect every line of code that handles your data at [GITHUB_URL].

## Contact

Open an issue at [GITHUB_URL]/issues.
