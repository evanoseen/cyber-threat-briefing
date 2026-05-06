import { fetchNewsletter } from "./newsletter.ts";
import { fetchTranscriptSegment } from "./youtube.ts";
import { fetchArticle } from "./article.ts";
import { generateBriefing } from "./generate.ts";
import { buildHtml } from "./template.ts";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

async function main() {
  const outputDir = join(import.meta.dir, "..", "output");
  await mkdir(outputDir, { recursive: true });

  console.log("Fetching Simply Cyber newsletter...");
  const newsletter = await fetchNewsletter();
  console.log(`Found: ${newsletter.title} (${newsletter.pubDate})`);
  console.log(`YouTube: ${newsletter.youtubeId} @ ${newsletter.youtubeTimestamp}s`);
  console.log(`Article: ${newsletter.articleUrl}`);

  console.log("\nFetching YouTube transcript segment...");
  let youtubeTranscript: string;
  try {
    youtubeTranscript = await fetchTranscriptSegment(
      newsletter.youtubeId,
      newsletter.youtubeTimestamp
    );
    console.log(`Transcript: ${youtubeTranscript.length} chars`);
  } catch (err) {
    console.warn(`YouTube transcript unavailable: ${err}. Using newsletter content only.`);
    youtubeTranscript = newsletter.endUserContent;
  }

  console.log("\nFetching news article...");
  let article;
  try {
    article = await fetchArticle(newsletter.articleUrl);
    console.log(`Article: "${article.title}" — ${article.body.length} chars`);
  } catch (err) {
    console.warn(`Article fetch failed: ${err}. Using newsletter content only.`);
    article = { title: "This Week's Threat", body: newsletter.endUserContent };
  }

  console.log("\nGenerating briefing with Claude...");
  const briefing = await generateBriefing({
    issueNumber: newsletter.issueNumber,
    pubDate: newsletter.pubDate,
    newsletterContent: newsletter.endUserContent,
    youtubeTranscript,
    articleTitle: article.title,
    articleBody: article.body,
  });
  console.log(`Headline: ${briefing.headline}`);

  // Date slug for filenames
  const dateSlug = new Date(newsletter.pubDate)
    .toISOString()
    .slice(0, 10);

  const mdPath = join(outputDir, `briefing-${dateSlug}.md`);
  const htmlPath = join(outputDir, `briefing-${dateSlug}.html`);

  await writeFile(mdPath, briefing.markdown, "utf-8");
  await writeFile(
    htmlPath,
    buildHtml(briefing.headline, briefing.markdown, newsletter.pubDate),
    "utf-8"
  );

  console.log(`\nDone.`);
  console.log(`  Markdown: ${mdPath}`);
  console.log(`  HTML:     ${htmlPath}`);
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
