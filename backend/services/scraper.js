const axios = require('axios');
const cheerio = require('cheerio');

async function fetchHtml(url) {
  try {
    const res = await axios.get(url, {
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'DNT': '1',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      },
      timeout: 10000
    });
    return res.data;
  } catch (err) {
    console.warn('fetchHtml error', url, err.message);
    throw err;
  }
}

async function scrapeWebsite(competitor) {
  const html = await fetchHtml(competitor.website);
  const $ = cheerio.load(html);

  // Remove script tags, style tags, and other unwanted elements
  $('script').remove();
  $('style').remove();
  $('noscript').remove();
  $('[class*="widget"]').remove();
  $('[class*="ad"]').remove();

  // Extract main title
  const title = competitor.selectors?.title
    ? $(competitor.selectors.title).first().text().trim()
    : $('h1').first().text().trim() || $('h2').first().text().trim() || $('title').text().trim();

  // Extract meaningful content - try multiple selectors
  let content = '';
  if (competitor.selectors?.content) {
    content = $(competitor.selectors.content).text();
  } else {
    // Try common content selectors in order
    const contentSelectors = [
      'main',
      'article',
      '[role="main"]',
      '.content',
      '.post-content',
      '.article-content',
      '[class*="entry-content"]',
      '[class*="post-body"]',
      'div[class*="article"]',
    ];

    for (const selector of contentSelectors) {
      const elem = $(selector).first().text();
      if (elem && elem.length > 100) {
        content = elem;
        break;
      }
    }

    // If still no content, fall back to paragraphs
    if (!content || content.length < 100) {
      content = $('p').slice(0, 20).map((i, el) => $(el).text()).get().join(' ');
    }
  }

  // Clean up content: remove extra whitespace, @layer, @media, etc.
  content = content
    .replace(/@(layer|media|import|font-face|keyframes)[^{]*{[^}]*}/g, '') // Remove CSS at-rules
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim()
    .slice(0, 4000);

  // Extract links (absolute) - convert to plain strings to avoid circular refs
  const links = $('a[href]').slice(0, 10).map((i, el) => {
    const l = $(el).attr('href');
    if (!l) return null;
    try {
      return l.startsWith('http') ? l : new URL(l, competitor.website).href;
    } catch (e) {
      return null;
    }
  }).get().filter(Boolean);

  const result = {
    title: String(title || '').slice(0, 200),
    content: String(content || ''),
    links: links.map(l => String(l)), // Ensure all are plain strings
    url: String(competitor.website)
  };

  // Log for debugging
  console.log(`Scraped ${competitor.name}: title="${result.title.slice(0, 40)}", content_length=${result.content.length}`);

  return result;
}

module.exports = { scrapeWebsite };


//
// const axios = require('axios');
// const cheerio = require('cheerio');

// async function fetchHtml(url) {
//   try {
//     const res = await axios.get(url, {
//       headers: { 'User-Agent': process.env.SCRAPER_USER_AGENT || 'Mozilla/5.0' },
//       timeout: 10000
//     });
//     return res.data;
//   } catch (err) {
//     console.warn('fetchHtml error', url, err.message);
//     throw err;
//   }
// }

// async function scrapeWebsite(competitor) {
//   const html = await fetchHtml(competitor.website);
//   const $ = cheerio.load(html);

//   // Extract main title
//   const title = competitor.selectors?.title
//     ? $(competitor.selectors.title).first().text().trim()
//     : $('h1, h2').first().text().trim() || $('title').text().trim();

//   // Extract meaningful content (first few paragraphs)
//   const content = competitor.selectors?.content
//     ? $(competitor.selectors.content).text()
//     : $('p').slice(0, 10).map((i, el) => $(el).text()).get().join(' ');

//   // Extract links (absolute)
//   const links = $('a').slice(0, 10).map((i, el) => {
//     const l = $(el).attr('href');
//     if (!l) return null;
//     return l.startsWith('http') ? l : new URL(l, competitor.website).href;
//   }).filter(Boolean);

//   return {
//     title: title || null,
//     content: (content || '').slice(0, 4000),
//     links,
//     url: competitor.website
//   };
// }

// module.exports = { scrapeWebsite };
