import * as cheerio from "cheerio";

export interface ArticleData {
  title: string;
  body: string;
}

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml",
};

export async function fetchArticle(url: string): Promise<ArticleData> {
  let res: Response;
  try {
    res = await fetch(url, { headers: HEADERS });
  } catch (err) {
    throw new Error(`Article fetch failed for ${url}: ${String(err)}`);
  }

  if (!res.ok) {
    throw new Error(`Article fetch returned ${res.status} for ${url}`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  // Remove noise
  $("script, style, nav, header, footer, aside, [class*=ad], [id*=ad]").remove();

  const title =
    $("h1").first().text().trim() ||
    $("meta[property='og:title']").attr("content") ||
    $("title").text().trim() ||
    "Article";

  // Try common article body selectors
  const bodySelectors = [
    "article",
    '[class*="article-body"]',
    '[class*="article__body"]',
    '[class*="story-body"]',
    '[class*="post-content"]',
    "main",
  ];

  let body = "";
  for (const sel of bodySelectors) {
    const el = $(sel).first();
    if (el.length) {
      body = el.text().replace(/\s+/g, " ").trim();
      if (body.length > 200) break;
    }
  }

  if (!body) {
    body = $("body").text().replace(/\s+/g, " ").trim().slice(0, 3000);
  }

  // Cap body at ~3000 chars to keep prompt size reasonable
  return { title, body: body.slice(0, 3000) };
}
