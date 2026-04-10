#!/usr/bin/env node
/**
 * JobTracker Media Agent
 * Usage: npm run promote
 *
 * Multi-step AI pipeline per platform:
 *   1. Strategize — angle, hook, target emotion
 *   2. Draft — platform-specific post
 *   3. Critique + Refine — self-review and rewrite
 *   4. Variant B — alternate angle
 *
 * Output → promo-draft.md (gitignored, review before posting)
 */

'use strict';

const { execSync } = require('child_process');
const fs           = require('fs');
const path         = require('path');
const https        = require('https');
const readline     = require('readline');

const ROOT      = path.resolve(__dirname, '..');
const CHANGELOG = path.join(ROOT, 'CHANGELOG.md');
const OUT       = path.join(ROOT, 'promo-draft.md');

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

function ask(q) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(r => rl.question(q, a => { rl.close(); r(a.trim()); }));
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function getLatestChangelogEntry() {
  if (!fs.existsSync(CHANGELOG)) return null;
  const content = fs.readFileSync(CHANGELOG, 'utf8');
  // Extract first ## [...] block
  const start = content.indexOf('\n## ');
  if (start < 0) return null;
  const end = content.indexOf('\n## ', start + 4);
  return end > 0 ? content.slice(start + 1, end).trim() : content.slice(start + 1).trim();
}

async function callClaude(apiKey, messages, maxTokens = 1200) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      model:      'claude-haiku-4-5-20251001',
      max_tokens: maxTokens,
      messages,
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
        catch (e) { reject(new Error('Parse error: ' + data.slice(0, 200))); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function log(msg) { process.stdout.write(msg); }

// ── Platform configs ──────────────────────────────────

const PRODUCT_CONTEXT = `
JobTracker is a free, open-source Chrome extension for job seekers.
Core value: tracks job applications, auto-reads Gmail to update statuses, uses AI (Claude) for interview prep (personalized question bank, STAR framework hints, LeetCode OA recommendations), stores ALL data locally in the browser — no server, no signup.
Target users: CS/finance/PM students and early-career professionals in the US, especially those applying to many companies at once.
Key differentiators: local-first privacy, Gmail automation, AI interview prep that no competitor offers.
GitHub: [GITHUB_URL]
`.trim();

const PLATFORMS = [
  {
    id: 'xiaohongshu',
    name: '小红书',
    systemPrompt: `You are an expert 小红书 (Xiaohongshu/RED) content strategist specializing in tech tools for job seekers. You deeply understand what makes posts go viral on this platform: relatable pain points, specific results, authentic voice, visual storytelling cues, and strategic hashtags.

小红书 algorithm rewards: saves (收藏), comments, long dwell time. Punished by: obviously promotional tone, vague claims, no personal angle.

Writing rules:
- Open with a hook that triggers recognition ("这个真的救了我" / "找工作被搞麻烦了的看这里")
- Use specific numbers and scenarios, not abstract benefits
- Write in first-person, warm and slightly casual
- Describe screenshots/visuals even if there are none yet ("截图如下↓")
- End with 6-10 targeted hashtags
- Length: 200-350 Chinese characters for body (not counting hashtags)
- No English corporate speak`,

    userPromptTemplate: (entry, context, step) => {
      if (step === 'strategy') return `
Product context:
${context}

Update being promoted:
${entry}

Before writing anything, analyze:
1. What is the ONE most relatable pain point this update solves for a Chinese job seeker?
2. What specific scenario should open the post? (e.g., "投了50份简历全靠excel记，结果漏了一个follow up")
3. What emotion should the reader feel by the end? (relief, excitement, curiosity, FOMO)
4. What are the 3 most relevant hashtags beyond the standard ones?

Output your strategy analysis in 150 words max. Be specific.
`;
      if (step === 'draft') return `
Using this strategy:
${entry}

Write a 小红书 post for this update. Follow all platform rules. Include placeholder text like [截图：Gmail自动同步界面] where a screenshot would go.
`;
      if (step === 'refine') return `
Here is a draft 小红书 post:
${entry}

Critique it as a harsh 小红书 algorithm expert:
- Is the opening hook strong enough to stop scrolling in 0.5 seconds?
- Is it too promotional / not authentic enough?
- Are specific details and numbers used?
- Will it get saves or just likes?

Then rewrite it as Variant A (same angle, tighter and more authentic) and Variant B (completely different angle/hook for A/B testing).

Format exactly:
VARIANT_A:
[post]

VARIANT_B:
[post]
`;
    },
  },

  {
    id: 'reddit',
    name: 'Reddit',
    systemPrompt: `You are a Reddit veteran who knows exactly how to share developer tools in job-seeking communities without getting banned or downvoted for being promotional.

Reddit job-seeker communities (r/cscareerquestions, r/csMajors, r/financialcareers) rules:
- Self-promotion must be clearly labeled and genuinely useful
- "I built this" framing is tolerated; "Check out this tool" is spam
- The community respects: honesty about limitations, open-source, free tools, specific technical detail
- Title formula that works: "I built [specific thing] because [personal frustration] — [one concrete result], open source"
- Body: short personal story (2-3 sentences) → what it does (3-5 bullets) → honest limitation → link

Never: vague superlatives, "game-changing", "revolutionary", excessive exclamation marks.`,

    userPromptTemplate: (entry, context, step) => {
      if (step === 'strategy') return `
Product context:
${context}

Update being promoted:
${entry}

Analyze:
1. Which subreddit(s) are best for this specific update? (consider: r/cscareerquestions, r/csMajors, r/webdev, r/datascience, r/financialcareers)
2. What's the title formula for each? Write 2 title options.
3. What's the one honest limitation I should mention to build trust?
4. What personal frustration story makes the best opening?

Keep analysis to 150 words.
`;
      if (step === 'draft') return `
Using this strategy:
${entry}

Write a Reddit post (title + body). Be authentic, specific, and community-appropriate. End with the GitHub link placeholder [GITHUB_URL].
`;
      if (step === 'refine') return `
Draft Reddit post:
${entry}

Critique as a r/cscareerquestions mod who's seen 1000 self-promo posts:
- Will this get removed as spam?
- Is it too salesy or generic?
- Does it provide enough standalone value even if no one clicks the link?

Rewrite:
VARIANT_A:
Title: [title]
Body: [body]

VARIANT_B:
Title: [title — different angle]
Body: [shorter, more conversational]
`;
    },
  },

  {
    id: 'twitter',
    name: 'Twitter / X',
    systemPrompt: `You are a developer Twitter content expert. You know what makes tech tool tweets actually get engagement vs. disappear.

What works: specific claim + clear audience + link. One punchy sentence. Optional: one bullet of the most impressive feature.
What doesn't: generic "excited to share", long threads for a simple tool, vague benefits.

Character limit: 240 max including [GITHUB_URL].
Audience: CS students, early-career devs, job seekers who follow developer accounts.`,

    userPromptTemplate: (entry, context, step) => {
      if (step === 'strategy') return `
Product context:
${context}

Update: ${entry}

What is the single most tweet-worthy claim from this update? Think: what would make someone stop scrolling and click? Give 3 headline options in one sentence each.
`;
      if (step === 'draft') return `
Best angle: ${entry}

Write 3 tweet options. Each must be under 240 chars including [GITHUB_URL]. Vary the hook: one factual, one pain-point, one curiosity.
`;
      if (step === 'refine') return `
Tweet drafts:
${entry}

Which 2 are strongest and why? Polish them.

VARIANT_A: [tweet]
VARIANT_B: [tweet]

Also suggest: best time to post (day + hour in ET) and 2-3 accounts to tag/reply to for amplification.
`;
    },
  },
];

// ── Agent loop for one platform ───────────────────────

async function runPlatformAgent(platform, changelogEntry, apiKey) {
  log(`\n  [${platform.name}] Strategizing...`);

  const context = PRODUCT_CONTEXT;

  // Step 1: Strategy
  const strategy = await callClaude(apiKey, [
    { role: 'user', content: platform.userPromptTemplate(changelogEntry, context, 'strategy') },
  ], 600);

  log(' Drafting...');

  // Step 2: Draft (uses strategy as context)
  const draftInput = `Strategy:\n${strategy}\n\nUpdate:\n${changelogEntry}`;
  const draft = await callClaude(apiKey, [
    { role: 'user', content: platform.userPromptTemplate(draftInput, context, 'draft') },
  ], 800);

  log(' Refining...');

  // Step 3: Critique + 2 variants
  const variants = await callClaude(apiKey, [
    { role: 'user', content: platform.userPromptTemplate(draft, context, 'refine') },
  ], 1200);

  log(' ✓\n');

  return { strategy, draft, variants };
}

// ── Main ──────────────────────────────────────────────

async function main() {
  loadEnv();
  console.log('\n📣  JobTracker Media Agent\n' + '─'.repeat(40));

  // API key
  let apiKey = process.env.ANTHROPIC_API_KEY || '';
  if (!apiKey) {
    apiKey = await ask('Anthropic API key (or add ANTHROPIC_API_KEY to .env): ');
    if (!apiKey) { console.log('No API key. Exiting.'); process.exit(1); }
  }

  // Get changelog entry
  const latestEntry = getLatestChangelogEntry();
  let changelogEntry = '';

  if (latestEntry) {
    console.log('\nLatest CHANGELOG entry:\n');
    console.log(latestEntry.slice(0, 400) + (latestEntry.length > 400 ? '...' : ''));
    const useLatest = await ask('\nUse this entry? (Enter = yes, or paste custom summary): ');
    changelogEntry = useLatest || latestEntry;
  } else {
    changelogEntry = await ask('Paste the update summary to promote: ');
  }

  if (!changelogEntry) { console.log('No content. Exiting.'); process.exit(0); }

  // Which platforms
  console.log('\nPlatforms: 小红书, Reddit, Twitter\n');
  const platformChoice = await ask('Which platforms? (Enter = all, or: 1=小红书, 2=Reddit, 3=Twitter, e.g. "1,2"): ');
  const selected = platformChoice
    ? PLATFORMS.filter((_, i) => platformChoice.split(',').map(s => s.trim()).includes(String(i + 1)))
    : PLATFORMS;

  console.log(`\nRunning ${selected.length}-platform agent pipeline...`);

  // Run agents
  const results = {};
  for (const platform of selected) {
    results[platform.id] = await runPlatformAgent(platform, changelogEntry, apiKey);
  }

  // Build output document
  const sections = selected.map(p => {
    const r = results[p.id];
    return [
      `## ${p.name}`,
      '',
      '### Strategy',
      r.strategy,
      '',
      '### Initial Draft',
      r.draft,
      '',
      '### Final Variants (A/B)',
      r.variants,
      '',
      '─'.repeat(60),
    ].join('\n');
  }).join('\n\n');

  const output = [
    `# Promo Draft — ${today()}`,
    '',
    '> Review carefully. Replace [GITHUB_URL] with actual URL. Post Variant A first, test B after 48h if A underperforms.',
    '',
    '## Update Being Promoted',
    '',
    changelogEntry.slice(0, 500),
    '',
    '─'.repeat(60),
    '',
    sections,
    '',
    `*Generated by \`npm run promote\` on ${today()}*`,
  ].join('\n');

  fs.writeFileSync(OUT, output);

  console.log('\n' + '─'.repeat(40));
  console.log('✅  Done!\n');
  console.log('  📝  promo-draft.md — review and post');
  console.log('\nPosting tips:');
  console.log('  小红书: Post Tue-Thu 12:00-14:00 or 20:00-22:00 CST');
  console.log('  Reddit: Post Mon-Thu 09:00-11:00 ET (r/cscareerquestions peak)');
  console.log('  Twitter: Post Tue-Wed 08:00-10:00 ET\n');
}

main().catch(err => { console.error('\n⚠  Error:', err.message); process.exit(1); });
