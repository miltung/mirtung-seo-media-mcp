# Mirtung Labs SEO, Media, News & PR Outreach MCP Server

[![CI](https://github.com/miltung/mirtung-seo-media-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/miltung/mirtung-seo-media-mcp/actions/workflows/ci.yml) [![npm version](https://img.shields.io/npm/v/mirtung-seo-media-mcp.svg)](https://www.npmjs.com/package/mirtung-seo-media-mcp) [![mirtung-seo-media-mcp MCP server - quality and maintenance score on Glama](https://glama.ai/mcp/servers/miltung/mirtung-seo-media-mcp/badges/score.svg)](https://glama.ai/mcp/servers/miltung/mirtung-seo-media-mcp) [![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/miltung/mirtung-seo-media-mcp)

**5-in-1 Model Context Protocol (MCP) server** giving Claude Desktop, Cursor, Windsurf, and AI marketing agents instant, structured access to **5 ultra-lightweight (256MB) SEO, AI Search (GEO), Google News, Podcast Host Email & B2B Email Verification engines** powered by [Mirtung Labs on Apify](https://apify.com/mirtung).

[![mirtung-seo-media-mcp MCP server - quality and maintenance score on Glama](https://glama.ai/mcp/servers/miltung/mirtung-seo-media-mcp/badges/card.svg)](https://glama.ai/mcp/servers/miltung/mirtung-seo-media-mcp)

---

## Included Tools (5 SEO, Media & PR Engines)

| Tool Name | Underlying Apify Actor | What It Extracts |
| :--- | :--- | :--- |
| `search_podcasts_and_host_emails` | [Podcast Directory & Host Emails Scraper](https://apify.com/mirtung/podcast-directory-host-emails-scraper) | Apple Podcasts + RSS host emails (live MX verified), active show filter, publishing cadence, sponsor signals & RAG Markdown |
| `search_google_news_decoded` | [Google News Scraper & URL Decoder](https://apify.com/mirtung/google-news-scraper-pro) | Google News search/topics with real publisher URL decoding & optional full article text |
| `audit_technical_seo_and_geo` | [Technical SEO & AI GEO / llms.txt Auditor](https://apify.com/mirtung/technical-seo-ai-geo-llms-auditor) | Audits `robots.txt` AI bot access, `llms.txt`, meta tags, canonicals, JSON-LD & broken links |
| `discover_autocomplete_keywords` | [Google, YouTube & Amazon Autocomplete](https://apify.com/mirtung/google-youtube-amazon-autocomplete-scraper) | Multi-platform autocomplete keywords & question expansion for SEO/content planning |
| `verify_b2b_emails_and_domains` | [B2B Bulk Email Verifier & Domain Intel](https://apify.com/mirtung/b2b-email-verifier-domain-intel) | Live DNS MX, SPF, DMARC, disposable email & ESP verification |

---

## Free Tier & Transparent Pricing

All 5 underlying Actors run on lightweight HTTP-only containers with transparent Pay-Per-Event pricing.

- **Apify Free Plan (`$5.00/mo` free credit):** Run thousands of structured lookups every month for free — no credit card required.
- Get your free API token at [console.apify.com/account/integrations](https://console.apify.com/account/integrations).

---

## Quick Setup

### Claude Desktop / Cursor / Windsurf (`mcpServers`)

Add this to your `claude_desktop_config.json` or `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "mirtung-seo-media": {
      "command": "npx",
      "args": ["-y", "mirtung-seo-media-mcp"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

### Docker

```bash
docker build -t mirtung-seo-media-mcp .
docker run -i --rm -e APIFY_TOKEN="YOUR_APIFY_API_TOKEN" mirtung-seo-media-mcp
```

---

## Example Prompts for Your AI Agent

- *"Find 15 active US AI & SaaS podcasts with MX-verified host emails and sponsor signals."*
- *"Pull the latest 10 decoded Google News articles about AI agents from the past 24 hours."*
- *"Audit apify.com and stripe.com for Technical SEO, AI bot robots.txt rules, and llms.txt readiness."*
- *"Expand the seed keyword 'mcp server' into question keywords across Google, YouTube, and Amazon."*
- *"Verify this list of PR outreach emails for MX validity, SPF/DMARC, and disposable domains."*

---

## Related Mirtung Labs MCP Servers

- **[mirtung-b2b-intel-mcp](https://github.com/miltung/mirtung-b2b-intel-mcp)** — Academic Papers 3-in-1, SEC EDGAR, Eventbrite/Meetup, Chrome Web Store & Hacker News
- **[mirtung-growth-sales-mcp](https://github.com/miltung/mirtung-growth-sales-mcp)** — YC Startups, ATS Jobs, Website Contacts/TechStack, Shopify & Apple App Store

## License

MIT License © 2026 [Mirtung Labs](https://apify.com/mirtung)
