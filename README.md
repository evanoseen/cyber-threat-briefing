# Cyber Threat Briefing Generator

Weekly cyber threat briefing for corporate intranets. Ingests the Simply Cyber newsletter, Gerry's YouTube hot takes, and the linked news article, then uses Claude to generate a plain-language briefing for everyday employees.

**Intranet page concept:** "You Are the Human Firewall" — cybersecurity is a team sport.

## What it does

1. Fetches the latest [Simply Cyber Newsletter](https://simplycyber.beehiiv.com/) via RSS
2. Extracts the **For End Users** section
3. Pulls Gerry's YouTube commentary transcript (timestamped segment)
4. Scrapes the linked news article
5. Calls Claude to produce a structured briefing: threat summary, why it matters, what to do
6. Outputs both `briefing-YYYY-MM-DD.md` and `briefing-YYYY-MM-DD.html` to `output/`

The HTML output is ready to paste into a corporate intranet security page.

## Setup

**1. Install dependencies**
```bash
bun install
```

**2. Set your Anthropic API key**
```bash
cp .env.example .env
# Edit .env and add your key:
# ANTHROPIC_API_KEY=sk-ant-...
```

**3. Run**
```bash
bun run generate
```

Output files appear in `output/`.

## Output structure

The briefing follows this format for non-technical employees:

- **Punchy headline** about the week's threat
- **Why this matters to you** — connection to real daily life
- **What happened** — factual summary of the news
- **Gerry's take** — key insight from Simply Cyber's commentary
- **What you should do** — 3 specific, actionable steps
- **One line to share** — shareable sentence for friends/family

## Requirements

- [Bun](https://bun.sh) 1.0+
- Anthropic API key (Claude)
- Internet access (RSS feed, YouTube transcripts, news articles)

## Sources

- Newsletter RSS: `https://rss.beehiiv.com/feeds/sdyjKjX6eY.xml`
- Simply Cyber: [simplycyber.io](https://simplycyber.io)

## Built for

Rogers Cybersecurity Catalyst — Corporate Intranet project (Issue #73)
