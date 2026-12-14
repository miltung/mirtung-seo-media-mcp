#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const APIFY_API_BASE = 'https://api.apify.com/v2';

function getToken() {
  return (process.env.APIFY_TOKEN || process.env.APIFY_API_TOKEN || '').trim();
}

async function runApifyActor(actorSlug, input, { timeoutSecs = 120 } = {}) {
  const token = getToken();
  if (!token) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: [
            'Missing APIFY_TOKEN environment variable.',
            'Get a free Apify API token ($5/month free credit) at: https://console.apify.com/account/integrations',
            `Or run this Actor directly: https://apify.com/${actorSlug.replace('~', '/')}`,
          ].join('\n'),
        },
      ],
    };
  }

  const url = `${APIFY_API_BASE}/acts/${encodeURIComponent(actorSlug)}/run-sync-get-dataset-items?token=${encodeURIComponent(token)}&format=json&clean=true&timeout=${timeoutSecs}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'MirtungSeoMediaMCP/1.0',
      },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout((timeoutSecs + 15) * 1000),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: `Apify Actor "${actorSlug}" returned HTTP ${res.status}: ${errBody.slice(0, 400)}`,
          },
        ],
      };
    }

    const items = await res.json();
    const list = Array.isArray(items) ? items : [items];
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              actor: actorSlug.replace('~', '/'),
              count: list.length,
              results: list,
            },
            null,
            2
          ),
        },
      ],
    };
  } catch (err) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: `Error calling Apify Actor "${actorSlug}": ${err.message}`,
        },
      ],
    };
  }
}

const server = new McpServer({
  name: 'mirtung-seo-media-mcp',
  version: '1.0.0',
});

// 1. Podcast Directory & Host Emails Scraper
server.tool(
  'search_podcasts_and_host_emails',
  'Discover podcasts from Apple Podcasts search, Top Charts, or direct RSS feeds with live DNS MX-verified host emails, active/dead show filtering, publishing cadence, sponsor signals, social links, and RAG Markdown. Use for PR guest booking, podcast sponsorship outreach, or media research. Do NOT use for written news articles (use search_google_news_decoded). Read-only external call to Apify Actor mirtung/podcast-directory-host-emails-scraper (256MB, Pay-Per-Event).',
  {
    mode: z.enum(['search', 'top_charts', 'direct_rss_or_ids']).default('search')
      .describe("Discovery mode: 'search' (keywords), 'top_charts' (Apple Top Charts), or 'direct_rss_or_ids' (Apple IDs/URLs/RSS)."),
    queries: z.array(z.string()).optional()
      .describe('Keywords for search mode (e.g., ["ai startups", "saas marketing"]).'),
    directInputs: z.array(z.string()).optional()
      .describe('Apple Podcast IDs, Apple URLs, or RSS feed URLs for direct_rss_or_ids mode.'),
    country: z.enum(['us', 'gb', 'ca', 'au', 'de', 'fr', 'kr', 'jp', 'in', 'sg', 'es', 'br', 'nl', 'se']).default('us')
      .describe('Two-letter Apple Podcasts storefront country code.'),
    onlyWithEmail: z.boolean().default(false)
      .describe('Set true to return only podcasts exposing a host contact email in RSS.'),
    onlyActive: z.boolean().default(false)
      .describe('Set true to exclude inactive shows without a recent episode.'),
    verifyEmailMx: z.boolean().default(true)
      .describe('Verify extracted host email domains via live DNS MX lookup.'),
    maxResults: z.number().int().min(1).max(100).default(15)
      .describe('Maximum podcasts to return (1-100).'),
  },
  async (args) => runApifyActor('mirtung~podcast-directory-host-emails-scraper', {
    ...args,
    includeMarkdown: true,
  })
);

// 2. Google News Scraper & Real URL Decoder
server.tool(
  'search_google_news_decoded',
  'Search Google News by keywords or topic feeds, decode encrypted news.google.com redirect links into clean real publisher URLs, and optionally extract full article text. Use for PR monitoring, market news tracking, or media briefings. Do NOT use for podcasts (use search_podcasts_and_host_emails). Read-only external call to Apify Actor mirtung/google-news-scraper-pro (Pay-Per-Event).',
  {
    queries: z.array(z.string()).optional()
      .describe('Keywords to search on Google News (e.g., ["AI agents", "OpenAI"]).'),
    topic: z.enum(['', 'TOP_HEADLINES', 'WORLD', 'NATION', 'BUSINESS', 'TECHNOLOGY', 'ENTERTAINMENT', 'SPORTS', 'SCIENCE', 'HEALTH']).default('')
      .describe('Optional Google News topic feed.'),
    countryLanguage: z.enum(['US:en', 'GB:en', 'CA:en', 'AU:en', 'IN:en', 'KR:ko', 'JP:ja', 'DE:de', 'FR:fr', 'ES:es', 'IT:it', 'BR:pt-419', 'MX:es-419', 'SG:en', 'TW:zh-Hant']).default('US:en')
      .describe('Regional Google News edition (Country:Language).'),
    timeRange: z.enum(['any', '1h', '12h', '24h', '7d', '30d', '1y']).default('7d')
      .describe('Recency window for search queries.'),
    decodeUrls: z.boolean().default(true)
      .describe('Decode news.google.com redirects into direct publisher URLs.'),
    extractArticleContent: z.boolean().default(false)
      .describe('Fetch decoded publisher pages and extract clean article text.'),
    maxItems: z.number().int().min(1).max(100).default(15)
      .describe('Maximum deduplicated articles to return (1-100).'),
  },
  async (args) => runApifyActor('mirtung~google-news-scraper-pro', {
    ...args,
    queries: args.queries && args.queries.length > 0 ? args.queries : ['AI agents'],
  })
);

// 3. Technical SEO & AI Search (GEO / llms.txt) Auditor
server.tool(
  'audit_technical_seo_and_geo',
  'Audit websites for technical SEO and AI Search readiness (GEO): checks robots.txt AI crawler rules (GPTBot, ClaudeBot, PerplexityBot), llms.txt presence, meta tags, canonicals, structured JSON-LD schema, and optional broken links. Use for SEO/GEO site audits or competitor analysis. Do NOT use for keyword suggestions (use discover_autocomplete_keywords). Read-only external call to Apify Actor mirtung/technical-seo-ai-geo-llms-auditor (256MB, Pay-Per-Event).',
  {
    startUrls: z.array(z.string()).min(1)
      .describe('Website URLs to audit (e.g., ["https://apify.com", "https://stripe.com"]).'),
    crawlMode: z.enum(['single', 'sitemap', 'crawl']).default('single')
      .describe("'single' (URLs only), 'sitemap' (discover from sitemap.xml), or 'crawl' (follow internal links)."),
    maxPagesPerSite: z.number().int().min(1).max(20).default(5)
      .describe('Maximum pages to audit per site (1-20).'),
    checkBrokenLinks: z.boolean().default(false)
      .describe('Check outbound/internal links for HTTP 4xx/5xx errors.'),
  },
  async (args) => runApifyActor('mirtung~technical-seo-ai-geo-llms-auditor', args)
);

// 4. Google, YouTube & Amazon Autocomplete Keyword Scraper
server.tool(
  'discover_autocomplete_keywords',
  'Extract real-time search autocomplete suggestions and question-based long-tail keywords across Google, YouTube, and Amazon. Use for SEO content planning, YouTube topic ideation, and e-commerce keyword research. Do NOT use for auditing an existing URL (use audit_technical_seo_and_geo). Read-only external call to Apify Actor mirtung/google-youtube-amazon-autocomplete-scraper (256MB, Pay-Per-Event).',
  {
    seedKeywords: z.array(z.string()).min(1)
      .describe('Seed keywords to expand (e.g., ["ai agents", "mcp server"]).'),
    sources: z.array(z.enum(['google', 'youtube', 'amazon'])).default(['google', 'youtube', 'amazon'])
      .describe('Platforms to query for autocomplete suggestions.'),
    expansionMode: z.enum(['basic', 'questions', 'alphabet', 'full']).default('questions')
      .describe("Expansion depth: 'basic', 'questions' (how/what/why), 'alphabet' (a-z), or 'full'."),
    country: z.enum(['us', 'gb', 'ca', 'au', 'de', 'fr', 'es', 'it', 'jp', 'kr', 'in', 'br', 'mx', 'nl', 'sg']).default('us')
      .describe('Target country code.'),
    language: z.enum(['en', 'ko', 'ja', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'hi']).default('en')
      .describe('Target language code.'),
    maxResults: z.number().int().min(1).max(300).default(100)
      .describe('Maximum keyword suggestions to return (1-300).'),
  },
  async (args) => runApifyActor('mirtung~google-youtube-amazon-autocomplete-scraper', args)
);

// 5. B2B Bulk Email Verifier & Domain Intel
server.tool(
  'verify_b2b_emails_and_domains',
  'Verify B2B email addresses in bulk via live DNS MX, SPF, DMARC, disposable-domain detection, typo detection, and email service provider (Google Workspace, Microsoft 365, etc.) fingerprinting. Use to clean PR/outreach email lists before sending. Do NOT use to discover new emails from websites or podcasts. Read-only external call to Apify Actor mirtung/b2b-email-verifier-domain-intel (256MB, Pay-Per-Event).',
  {
    emails: z.array(z.string()).min(1)
      .describe('List of email addresses to verify (e.g., ["support@stripe.com", "test@mailinator.com"]).'),
    checkSpfDmarc: z.boolean().default(true)
      .describe('Check domain SPF and DMARC DNS security records.'),
    detectDisposable: z.boolean().default(true)
      .describe('Flag temporary/throwaway email domains.'),
    deduplicate: z.boolean().default(true)
      .describe('Remove duplicate emails before verification.'),
  },
  async (args) => runApifyActor('mirtung~b2b-email-verifier-domain-intel', args)
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('Fatal MCP server error:', err);
  process.exit(1);
});
