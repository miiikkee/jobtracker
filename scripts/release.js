#!/usr/bin/env node
/**
 * JobTracker Release Script
 * Usage: npm run release
 *
 * 1. Shows recent git commits
 * 2. Prompts for a human-readable summary + version
 * 3. Prepends a new entry to CHANGELOG.md
 * 4. Generates platform-specific promo copy via Claude API
 * 5. Writes everything to release-draft.md for review
 */

'use strict';

const { execSync }  = require('child_process');
const fs            = require('fs');
const path          = require('path');
const https         = require('https');
const readline      = require('readline');

const ROOT      = path.resolve(__dirname, '..');
const CHANGELOG = path.join(ROOT, 'CHANGELOG.md');
const ROADMAP   = path.join(ROOT, 'ROADMAP.md');
const DRAFT     = path.join(ROOT, 'release-draft.md');

// ── Helpers ───────────────────────────────────────────

function loadEnv() {
  const p = path.join(ROOT, '.env');
  if (!fs.existsSync(p)) return;
  fs.readFileSync(p, 'utf8').split('\n').forEach(line => {
    const eq = line.indexOf('=');
    if (eq < 1) return;
    const k = line.slice(0, eq).trim();
    const v = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (k && !process.env[k]) process.env[k] = v;
  });
}

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => rl.question(question, a => { rl.close(); resolve(a.trim()); }));
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function getCommitsSinceLastEntry() {
  try {
    // Find the last commit hash mentioned in CHANGELOG.md via git log
    const log = execSync('git log --oneline', { cwd: ROOT }).toString().trim();
    const lines = log.split('\n');

    // Find where CHANGELOG.md was last modified
    try {
      const lastChangelogCommit = execSync(
        'git log --oneline --follow -1 CHANGELOG.md',
        { cwd: ROOT }
      ).toString().trim().split(' ')[0];

      const idx = lines.findIndex(l => l.startsWith(lastChangelogCommit));
      const newLines = idx > 0 ? lines.slice(0, idx) : lines.slice(0, 10);
      return newLines;
    } catch {
      return lines.slice(0, 10);
    }
  } catch {
    return [];
  }
}

async function callClaude(apiKey, prompt) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1800,
      messages: [{ role: 'user', content: prompt }],
    });

    const req = https.request({
      hostname: 'api.anthropic.com',
      path:     '/v1/messages',
      method:   'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':         apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Length':    Buffer.byteLength(body),
      },
    }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try   { resolve(JSON.parse(data).content?.[0]?.text || ''); }
        catch (e) { reject(e); }
      });
    });

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// ── Main ──────────────────────────────────────────────

async function main() {
  loadEnv();
  console.log('\n🚀  JobTracker Release Script\n' + '─'.repeat(40));

  // ── 1. Show recent commits ──
  const commits = getCommitsSinceLastEntry();
  if (!commits.length) {
    console.log('\nNo new commits since last CHANGELOG entry. Exiting.\n');
    process.exit(0);
  }

  console.log('\nNew commits since last entry:');
  commits.forEach(l => console.log('  ' + l));

  // ── 2. Ask for summary + version ──
  console.log('');
  const summary = await ask('Release summary (1-2 sentences for humans): ');
  if (!summary) { console.log('Aborted.'); process.exit(0); }

  const version = await ask('Version (e.g. v3.1.0) or press Enter to use [Unreleased]: ');
  const tag = version || 'Unreleased';

  // ── 3. Build CHANGELOG entry ──
  const changeLines = commits.map(l => {
    // Strip commit hash prefix and format
    const msg = l.replace(/^[a-f0-9]+ /, '').replace(/^(feat|fix|chore|docs|refactor|style):\s*/i, '');
    return `- ${msg}`;
  }).join('\n');

  const entry = [
    `## [${tag}] — ${today()}`,
    '',
    summary,
    '',
    '### Changes',
    changeLines,
    '',
    '---',
    '',
  ].join('\n');

  // Prepend after the header line
  let existing = fs.existsSync(CHANGELOG)
    ? fs.readFileSync(CHANGELOG, 'utf8')
    : '# Changelog\n\n';

  const headerEnd = existing.indexOf('\n\n') + 2;
  const header    = existing.slice(0, headerEnd);
  const rest      = existing.slice(headerEnd);
  fs.writeFileSync(CHANGELOG, header + entry + rest);
  console.log('\n✓  CHANGELOG.md updated');

  // ── 4. Claude API for promo copy ──
  let apiKey = process.env.ANTHROPIC_API_KEY || '';
  if (!apiKey) {
    apiKey = await ask('\nAnthropic API key (or add to .env as ANTHROPIC_API_KEY=sk-ant-...): ');
  }

  let promoCopy = '';
  if (apiKey) {
    process.stdout.write('Generating promo copy...');

    const prompt = `You are writing update announcements for JobTracker, an open-source Chrome extension for job seekers.

What JobTracker does: tracks job applications, auto-reads Gmail to update statuses, uses Claude AI for interview prep (question bank, STAR hints, LeetCode recommendations), stores ALL data locally in the browser.

This update: ${summary}

Changes in this release:
${changeLines}

Generate THREE platform-specific announcements. Use EXACTLY this separator format:

---XIAOHONGSHU---
(Simplified Chinese, warm/casual tone, 150-200 chars per paragraph, 2-3 paragraphs. Include specific feature details. End with 5-8 hashtags: #求职 #找工作 #Chrome插件 etc.)

---REDDIT---
(English, r/cscareerquestions tone. Title on first line, then body. Mention it's open-source and free. 1 paragraph + bullet list of key changes. End with GitHub link placeholder: [GITHUB_URL])

---TWITTER---
(English. One tweet, max 240 chars including [GITHUB_URL] placeholder. Punchy and specific.)
`;

    try {
      promoCopy = await callClaude(apiKey, prompt);
      console.log(' ✓');
    } catch (e) {
      console.log(' ✗ (' + e.message + ')');
      promoCopy = '(Claude API call failed — add ANTHROPIC_API_KEY to .env and rerun)';
    }
  } else {
    console.log('\n⚠  No API key — skipping promo copy generation');
    promoCopy = '(No API key provided — set ANTHROPIC_API_KEY in .env and rerun)';
  }

  // ── 5. Write release-draft.md ──
  const draft = [
    `# Release Draft — ${tag} (${today()})`,
    '',
    '## Summary',
    summary,
    '',
    '## Commits Included',
    commits.map(l => '- ' + l).join('\n'),
    '',
    '---',
    '',
    '## Platform Copy',
    '',
    promoCopy,
    '',
    '---',
    '',
    `*Generated by \`npm run release\` on ${today()}*`,
    '*Review carefully before posting. Replace [GITHUB_URL] with actual URL.*',
  ].join('\n');

  fs.writeFileSync(DRAFT, draft);
  console.log('✓  release-draft.md generated');

  // ── 6. Reminder about ROADMAP ──
  console.log('\n' + '─'.repeat(40));
  console.log('✅  Done!\n');
  console.log('  📋  CHANGELOG.md  — updated automatically');
  console.log('  📝  release-draft.md — review & post to each platform');
  console.log('  🗺   ROADMAP.md  — update manually (move items ✅ / add new ones)');

  if (version) {
    console.log(`\nTo tag this release:\n  git add -A && git commit -m "release: ${tag}" && git tag ${tag} && git push origin main --tags`);
  } else {
    console.log('\nTo commit:\n  git add -A && git commit -m "docs: update CHANGELOG and release draft"');
  }
  console.log('');
}

main().catch(err => { console.error('\n⚠  Error:', err.message); process.exit(1); });
