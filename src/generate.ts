import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export interface BriefingInput {
  issueNumber: string;
  pubDate: string;
  newsletterContent: string;
  youtubeTranscript: string;
  articleTitle: string;
  articleBody: string;
}

export interface BriefingOutput {
  markdown: string;
  headline: string;
}

const SYSTEM_PROMPT = `You are a corporate cybersecurity awareness writer. You write weekly intranet briefings for everyday employees — not IT staff, not executives. Your tone is direct, warm, and clear. No jargon. No fear-mongering. Just: here is the threat, here is why you should care, here is what to do.

Your output is a single weekly briefing following this exact structure:

# [Punchy headline about the week's threat — one sentence]

**Why this matters to you**
2-3 sentences. Connect the threat to something real in the employee's daily life (their personal accounts, their work devices, their family). No acronyms. No technical terms.

**What happened**
3-4 sentences. Summarize the news. What was the threat, who was affected, how big was it. Stay factual.

**Gerry's take**
2-3 sentences. Summarize the expert commentary from the provided transcript. What's the headline insight a non-technical person should take away? Keep Gerry's voice — direct and no-nonsense.

**What you should do**
Exactly 3 bullet points. Each one is a specific, actionable step a regular employee can take today. Start each with a verb. Keep it simple.

**One line to share**
One sentence that employees can forward to friends or family who don't follow security news. Make it conversational.

---

Rules:
- Never use jargon (no "attack vector," "threat actor," "CVE," "exploit," "APT," etc.)
- Never use scare language
- Keep the whole briefing under 400 words
- The page is called "You Are the Human Firewall" — reinforce that security is a team sport
- Write as if speaking to a smart, busy person who has 2 minutes to read this`;

export async function generateBriefing(input: BriefingInput): Promise<BriefingOutput> {
  const userPrompt = `Generate this week's cyber threat briefing from the three sources below.

NEWSLETTER SECTION (FOR END USERS, Simply Cyber Newsletter #${input.issueNumber}, ${input.pubDate}):
${input.newsletterContent}

GERRY'S HOT TAKES TRANSCRIPT SEGMENT:
${input.youtubeTranscript}

NEWS ARTICLE — "${input.articleTitle}":
${input.articleBody}

Write the briefing now following the system prompt structure exactly.`;

  const message = await client.messages.create({
    model: "claude-opus-4-7",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userPrompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type from Claude");

  const markdown = content.text.trim();
  const headlineMatch = markdown.match(/^#\s+(.+)$/m);
  const headline = headlineMatch ? headlineMatch[1].trim() : "Weekly Cyber Threat Briefing";

  return { markdown, headline };
}
