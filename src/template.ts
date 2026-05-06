export function buildHtml(headline: string, markdownBody: string, pubDate: string): string {
  // Convert basic markdown to HTML (no external dep needed for this simple structure)
  const htmlBody = markdownBody
    .replace(/^# .+$/m, "") // remove h1, we put it in the header
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^\*\*(.+)\*\*$/gm, "<h3>$1</h3>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/^• (.+)$/gm, "<li>$1</li>")
    .replace(/^- (.+)$/gm, "<li>$1</li>")
    .replace(/(<li>[\s\S]+?<\/li>)+/g, (m) => `<ul>${m}</ul>`)
    .replace(/^---$/gm, "<hr>")
    .replace(/\n\n+/g, "\n")
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return "";
      if (trimmed.startsWith("<")) return trimmed;
      return `<p>${trimmed}</p>`;
    })
    .filter(Boolean)
    .join("\n");

  const dateStr = new Date(pubDate).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>You Are the Human Firewall — ${dateStr}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f4f6f9;
      color: #1a1a2e;
      line-height: 1.6;
      padding: 2rem 1rem;
    }
    .container {
      max-width: 720px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
    }
    .banner {
      background: linear-gradient(135deg, #0d1b2a 0%, #1b2a4a 100%);
      color: #fff;
      padding: 2rem 2.5rem;
    }
    .banner .label {
      font-size: 0.75rem;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: #4fc3f7;
      margin-bottom: 0.5rem;
      font-weight: 600;
    }
    .banner h1 {
      font-size: 1.6rem;
      font-weight: 700;
      line-height: 1.3;
      margin-bottom: 0.75rem;
    }
    .banner .date {
      font-size: 0.85rem;
      color: rgba(255,255,255,0.6);
    }
    .shield-badge {
      display: inline-block;
      background: #4fc3f7;
      color: #0d1b2a;
      font-size: 0.7rem;
      font-weight: 700;
      padding: 0.2rem 0.6rem;
      border-radius: 20px;
      margin-bottom: 1rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    .content {
      padding: 2rem 2.5rem;
    }
    .content h3 {
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #1565c0;
      font-weight: 700;
      margin: 1.5rem 0 0.5rem;
      border-left: 3px solid #1565c0;
      padding-left: 0.6rem;
    }
    .content p {
      font-size: 0.95rem;
      color: #2d3748;
      margin-bottom: 0.75rem;
    }
    .content ul {
      margin: 0.5rem 0 1rem 0;
      padding: 0;
      list-style: none;
    }
    .content ul li {
      font-size: 0.95rem;
      color: #2d3748;
      padding: 0.4rem 0 0.4rem 1.5rem;
      position: relative;
    }
    .content ul li::before {
      content: "✓";
      position: absolute;
      left: 0;
      color: #2e7d32;
      font-weight: 700;
    }
    .content hr {
      border: none;
      border-top: 1px solid #e8ecf0;
      margin: 1.5rem 0;
    }
    .footer {
      background: #f8fafc;
      border-top: 1px solid #e8ecf0;
      padding: 1rem 2.5rem;
      font-size: 0.8rem;
      color: #718096;
      text-align: center;
    }
    .footer a { color: #1565c0; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="banner">
      <div class="shield-badge">🛡 You Are the Human Firewall</div>
      <h1>${headline}</h1>
      <div class="date">Week of ${dateStr} &nbsp;·&nbsp; Simply Cyber Newsletter</div>
    </div>
    <div class="content">
${htmlBody}
    </div>
    <div class="footer">
      Powered by <a href="https://simplycyber.io" target="_blank">Simply Cyber</a> &nbsp;·&nbsp;
      Cybersecurity is a team sport. Share this with your team.
    </div>
  </div>
</body>
</html>`;
}
