import * as cheerio from "cheerio";

const RSS_FEED_URL = "https://rss.beehiiv.com/feeds/sdyjKjX6eY.xml";

export interface NewsletterData {
  title: string;
  pubDate: string;
  issueNumber: string;
  endUserContent: string;
  youtubeId: string;
  youtubeTimestamp: number;
  articleUrl: string;
}

function stripUtmParams(url: string): string {
  try {
    const parsed = new URL(url);
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach(
      (p) => parsed.searchParams.delete(p)
    );
    return parsed.toString();
  } catch {
    return url;
  }
}

function extractYoutubeId(url: string): { id: string; timestamp: number } | null {
  try {
    const parsed = new URL(url);
    let videoId = "";
    let timestamp = 0;

    if (parsed.hostname === "youtu.be") {
      videoId = parsed.pathname.slice(1);
      timestamp = parseInt(parsed.searchParams.get("t") ?? "0", 10);
    } else if (parsed.hostname.includes("youtube.com")) {
      videoId = parsed.searchParams.get("v") ?? "";
      timestamp = parseInt(parsed.searchParams.get("t") ?? "0", 10);
    }

    return videoId ? { id: videoId, timestamp } : null;
  } catch {
    return null;
  }
}

export async function fetchNewsletter(): Promise<NewsletterData> {
  const res = await fetch(RSS_FEED_URL);
  if (!res.ok) throw new Error(`RSS fetch failed: ${res.status} ${res.statusText}`);

  const xml = await res.text();

  // Extract first CDATA item
  const cdataMatch = xml.match(/<content:encoded><!\[CDATA\[([\s\S]*?)\]\]><\/content:encoded>/);
  if (!cdataMatch) throw new Error("No CDATA content found in RSS feed");

  const html = cdataMatch[1];

  // Extract title and date
  const titleMatch = xml.match(/<title>([^<]+)<\/title>/);
  const pubDateMatch = xml.match(/<pubDate>([^<]+)<\/pubDate>/);
  const title = titleMatch ? titleMatch[1].trim() : "Simply Cyber Newsletter";
  const pubDate = pubDateMatch ? pubDateMatch[1].trim() : new Date().toUTCString();
  const issueMatch = title.match(/#(\d+)/);
  const issueNumber = issueMatch ? issueMatch[1] : "unknown";

  // Find the FOR END USERS section
  const $ = cheerio.load(html);
  let endUserContent = "";
  let youtubeId = "";
  let youtubeTimestamp = 0;
  let articleUrl = "";

  // Walk headers to find the END USERS section
  $("h1, h2, h3, h4").each((_i, el) => {
    const text = $(el).text().toUpperCase();
    if (text.includes("END USER")) {
      // Collect sibling elements until the next header
      let node = $(el).next();
      const sectionParts: string[] = [];

      while (node.length && !node.is("h1, h2, h3, h4")) {
        const nodeHtml = $.html(node);
        sectionParts.push(nodeHtml);

        // Extract YouTube links
        if (!youtubeId) {
          node.find("a[href]").addBack("a[href]").each((_j, a) => {
            const href = $(a).attr("href") ?? "";
            if ((href.includes("youtu.be") || href.includes("youtube.com")) && !youtubeId) {
              const ytData = extractYoutubeId(href);
              if (ytData) {
                youtubeId = ytData.id;
                youtubeTimestamp = ytData.timestamp;
              }
            }
          });
        }

        // Extract news article links (skip YouTube and beehiiv domains)
        if (!articleUrl) {
          node.find("a[href]").addBack("a[href]").each((_j, a) => {
            const href = $(a).attr("href") ?? "";
            try {
              const parsed = new URL(href);
              const host = parsed.hostname;
              if (
                !host.includes("youtu") &&
                !host.includes("beehiiv") &&
                !host.includes("simplycyber") &&
                !articleUrl
              ) {
                articleUrl = stripUtmParams(href);
              }
            } catch {
              // skip malformed URLs
            }
          });
        }

        node = node.next();
      }

      // Convert section HTML to plain text
      const sectionEl = cheerio.load(sectionParts.join(""));
      endUserContent = sectionEl.text().replace(/\s+/g, " ").trim();
    }
  });

  if (!endUserContent) throw new Error("Could not find FOR END USERS section in newsletter");
  if (!youtubeId) throw new Error("Could not find YouTube link in FOR END USERS section");
  if (!articleUrl) throw new Error("Could not find news article link in FOR END USERS section");

  return { title, pubDate, issueNumber, endUserContent, youtubeId, youtubeTimestamp, articleUrl };
}
