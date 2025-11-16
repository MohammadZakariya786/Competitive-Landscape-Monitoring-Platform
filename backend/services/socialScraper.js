const axios = require('axios');
const xml2js = require('xml2js');
const cheerio = require('cheerio');

// Scrape article page to extract featured image
async function scrapeArticleImage(articleUrl) {
  try {
    const res = await axios.get(articleUrl, { 
      timeout: 10000, 
      headers: { 'User-Agent': process.env.SCRAPER_USER_AGENT || 'Mozilla/5.0' }
    });
    const $ = cheerio.load(res.data);
    
    // Try common image selectors for featured images
    let imageUrl = null;
    
    // Try og:image meta tag (most reliable)
    imageUrl = $('meta[property="og:image"]').attr('content');
    if (imageUrl) return imageUrl;
    
    // Try twitter:image meta tag
    imageUrl = $('meta[name="twitter:image"]').attr('content');
    if (imageUrl) return imageUrl;
    
    // Try first large img tag in article
    const firstImg = $('article img, main img, [role="main"] img').first().attr('src');
    if (firstImg) return firstImg;
    
    // Try meta image tag
    imageUrl = $('meta[name="image"]').attr('content');
    if (imageUrl) return imageUrl;
    
    return null;
  } catch (err) {
    return null;
  }
}

async function fetchRss(url) {
  try {
    const res = await axios.get(url, { timeout: 30000, headers: { 'User-Agent': process.env.SCRAPER_USER_AGENT } });
    const parsed = await xml2js.parseStringPromise(res.data);
    
    // Handle both RSS and Atom formats
    let items = [];
    
    // Check if it's RSS format
    if (parsed?.rss?.channel?.[0]?.item) {
      items = (parsed.rss.channel[0].item || []).map(i => {
        // Extract title - handle CDATA
        let title = '';
        if (typeof i.title?.[0] === 'string') {
          title = i.title[0];
        } else if (i.title?.[0]?._) {
          title = i.title[0]._;
        } else {
          title = String(i.title?.[0] || '');
        }
        title = title.replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim();

        // Extract link - handle CDATA
        let link = '';
        if (typeof i.link?.[0] === 'string') {
          link = i.link[0];
        } else if (i.link?.[0]?._) {
          link = i.link[0]._;
        } else {
          link = String(i.link?.[0] || '');
        }
        link = link.replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim();

        // Extract description
        let rawContent = '';
        if (typeof i.description?.[0] === 'string') {
          rawContent = i.description[0];
        } else if (i.description?.[0]?._) {
          rawContent = i.description[0]._;
        } else if (i['content:encoded']?.[0]) {
          rawContent = typeof i['content:encoded'][0] === 'string' ? i['content:encoded'][0] : i['content:encoded'][0]._;
        } else {
          rawContent = '';
        }
        
        const $ = cheerio.load(rawContent);
        const textContent = $('p, h1, h2, h3').slice(0, 5).map((_, el) => $(el).text()).get().join(' ');
        
        let imageUrl = null;
        if (i['media:thumbnail']?.[0]?.$?.url) {
          imageUrl = i['media:thumbnail'][0].$.url;
        } else if (i['media:content']?.[0]?.$?.url && i['media:content'][0].$.medium === 'image') {
          imageUrl = i['media:content'][0].$.url;
        } else if (i.enclosure?.[0]?.$?.url && i.enclosure[0].$.type?.includes('image')) {
          imageUrl = i.enclosure[0].$.url;
        } else {
          const imgMatch = rawContent.match(/<img[^>]+src=["']([^"']+)["']/);
          if (imgMatch) imageUrl = imgMatch[1];
        }
        
        // Extract pubDate
        let pubDate = null;
        if (i.pubDate?.[0]) {
          const dateStr = typeof i.pubDate[0] === 'string' ? i.pubDate[0] : i.pubDate[0]._;
          pubDate = new Date(dateStr.replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim());
        }
        
        return {
          title: title,
          link: link,
          content: textContent.trim(),
          image: imageUrl || null,
          pubDate: pubDate
        };
      });
    }
    // Check if it's Atom format
    else if (parsed?.feed?.entry) {
      items = (parsed.feed.entry || []).map(entry => {
        // Extract content
        let rawContent = '';
        if (typeof entry.content?.[0] === 'string') {
          rawContent = entry.content[0];
        } else if (entry.content?.[0]?._) {
          rawContent = entry.content[0]._;
        } else if (typeof entry.summary?.[0] === 'string') {
          rawContent = entry.summary[0];
        } else if (entry.summary?.[0]?._) {
          rawContent = entry.summary[0]._;
        } else {
          rawContent = '';
        }
        
        const $ = cheerio.load(rawContent);
        const textContent = $('p, h1, h2, h3').slice(0, 5).map((_, el) => $(el).text()).get().join(' ');
        
        let imageUrl = null;
        // Try media:thumbnail in Atom
        if (entry['media:thumbnail']?.[0]?.$?.url) {
          imageUrl = entry['media:thumbnail'][0].$.url;
        }
        // Try media:content with image in Atom
        else if (entry['media:content']?.[0]?.$?.url && entry['media:content'][0].$.medium === 'image') {
          imageUrl = entry['media:content'][0].$.url;
        }
        // Try img tag in content
        else {
          const imgMatch = rawContent.match(/<img[^>]+src=["']([^"']+)["']/);
          if (imgMatch) {
            imageUrl = imgMatch[1];
          }
        }
        
        // Extract link from Atom entry
        const linkElement = entry.link?.find(l => l.$.rel === 'alternate' || !l.$.rel);
        let link = linkElement?.$.href || entry.link?.[0]?.$.href || '';
        link = String(link).replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim();
        
        // Handle title - can be string or object with _ property
        let title = '';
        if (entry.title?.[0]) {
          if (typeof entry.title[0] === 'string') {
            title = entry.title[0];
          } else if (typeof entry.title[0] === 'object' && entry.title[0]._) {
            title = entry.title[0]._;
          } else if (typeof entry.title[0] === 'object') {
            // Handle case where title is object without _ property
            title = String(entry.title[0]);
          } else {
            title = String(entry.title[0]);
          }
        }
        title = title.replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim();
        
        // Extract published date from Atom
        let pubDate = null;
        if (entry.published?.[0]) {
          const dateStr = typeof entry.published[0] === 'string' ? entry.published[0] : entry.published[0]._;
          pubDate = new Date(dateStr);
        } else if (entry.updated?.[0]) {
          const dateStr = typeof entry.updated[0] === 'string' ? entry.updated[0] : entry.updated[0]._;
          pubDate = new Date(dateStr);
        }
        
        return {
          title: title,
          link: link,
          content: textContent.trim(),
          image: imageUrl || null,
          pubDate: pubDate
        };
      });
    }

    return items;
  } catch (err) {
    console.warn('fetchRss failed', url, err.message);
    return [];
  }
}

module.exports = { fetchRss, scrapeArticleImage };


//backup-code
// const axios = require('axios');
// const xml2js = require('xml2js');
// const cheerio = require('cheerio');

// async function fetchRss(url) {
//   try {
//     const res = await axios.get(url, { timeout: 30000, headers: { 'User-Agent': process.env.SCRAPER_USER_AGENT } });
//     const parsed = await xml2js.parseStringPromise(res.data);
    
//     // Handle both RSS and Atom formats
//     let items = [];
    
//     // Check if it's RSS format
//     if (parsed?.rss?.channel?.[0]?.item) {
//       items = (parsed.rss.channel[0].item || []).map(i => {
//         // Extract title - handle CDATA
//         let title = '';
//         if (typeof i.title?.[0] === 'string') {
//           title = i.title[0];
//         } else if (i.title?.[0]?._) {
//           title = i.title[0]._;
//         } else {
//           title = String(i.title?.[0] || '');
//         }
//         title = title.replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim();

//         // Extract link - handle CDATA
//         let link = '';
//         if (typeof i.link?.[0] === 'string') {
//           link = i.link[0];
//         } else if (i.link?.[0]?._) {
//           link = i.link[0]._;
//         } else {
//           link = String(i.link?.[0] || '');
//         }
//         link = link.replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim();

//         // Extract description
//         let rawContent = '';
//         if (typeof i.description?.[0] === 'string') {
//           rawContent = i.description[0];
//         } else if (i.description?.[0]?._) {
//           rawContent = i.description[0]._;
//         } else if (i['content:encoded']?.[0]) {
//           rawContent = typeof i['content:encoded'][0] === 'string' ? i['content:encoded'][0] : i['content:encoded'][0]._;
//         } else {
//           rawContent = '';
//         }
        
//         const $ = cheerio.load(rawContent);
//         const textContent = $('p, h1, h2, h3').slice(0, 5).map((_, el) => $(el).text()).get().join(' ');
        
//         let imageUrl = null;
//         if (i['media:thumbnail']?.[0]?.$?.url) {
//           imageUrl = i['media:thumbnail'][0].$.url;
//         } else if (i['media:content']?.[0]?.$?.url && i['media:content'][0].$.medium === 'image') {
//           imageUrl = i['media:content'][0].$.url;
//         } else if (i.enclosure?.[0]?.$?.url && i.enclosure[0].$.type?.includes('image')) {
//           imageUrl = i.enclosure[0].$.url;
//         } else {
//           const imgMatch = rawContent.match(/<img[^>]+src=["']([^"']+)["']/);
//           if (imgMatch) imageUrl = imgMatch[1];
//         }
        
//         // Extract pubDate
//         let pubDate = null;
//         if (i.pubDate?.[0]) {
//           const dateStr = typeof i.pubDate[0] === 'string' ? i.pubDate[0] : i.pubDate[0]._;
//           pubDate = new Date(dateStr.replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim());
//         }
        
//         return {
//           title: title,
//           link: link,
//           content: textContent.trim(),
//           image: imageUrl || null,
//           pubDate: pubDate
//         };
//       });
//     }
//     // Check if it's Atom format
//     else if (parsed?.feed?.entry) {
//       items = (parsed.feed.entry || []).map(entry => {
//         // Extract content
//         let rawContent = '';
//         if (typeof entry.content?.[0] === 'string') {
//           rawContent = entry.content[0];
//         } else if (entry.content?.[0]?._) {
//           rawContent = entry.content[0]._;
//         } else if (typeof entry.summary?.[0] === 'string') {
//           rawContent = entry.summary[0];
//         } else if (entry.summary?.[0]?._) {
//           rawContent = entry.summary[0]._;
//         } else {
//           rawContent = '';
//         }
        
//         const $ = cheerio.load(rawContent);
//         const textContent = $('p, h1, h2, h3').slice(0, 5).map((_, el) => $(el).text()).get().join(' ');
        
//         let imageUrl = null;
//         // Try media:thumbnail in Atom
//         if (entry['media:thumbnail']?.[0]?.$?.url) {
//           imageUrl = entry['media:thumbnail'][0].$.url;
//         }
//         // Try media:content with image in Atom
//         else if (entry['media:content']?.[0]?.$?.url && entry['media:content'][0].$.medium === 'image') {
//           imageUrl = entry['media:content'][0].$.url;
//         }
//         // Try img tag in content
//         else {
//           const imgMatch = rawContent.match(/<img[^>]+src=["']([^"']+)["']/);
//           if (imgMatch) {
//             imageUrl = imgMatch[1];
//           }
//         }
        
//         // Extract link from Atom entry
//         const linkElement = entry.link?.find(l => l.$.rel === 'alternate' || !l.$.rel);
//         let link = linkElement?.$.href || entry.link?.[0]?.$.href || '';
//         link = String(link).replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim();
        
//         // Handle title - can be string or object with _ property
//         let title = '';
//         if (entry.title?.[0]) {
//           if (typeof entry.title[0] === 'string') {
//             title = entry.title[0];
//           } else if (typeof entry.title[0] === 'object' && entry.title[0]._) {
//             title = entry.title[0]._;
//           } else if (typeof entry.title[0] === 'object') {
//             // Handle case where title is object without _ property
//             title = String(entry.title[0]);
//           } else {
//             title = String(entry.title[0]);
//           }
//         }
//         title = title.replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim();
        
//         // Extract published date from Atom
//         let pubDate = null;
//         if (entry.published?.[0]) {
//           const dateStr = typeof entry.published[0] === 'string' ? entry.published[0] : entry.published[0]._;
//           pubDate = new Date(dateStr);
//         } else if (entry.updated?.[0]) {
//           const dateStr = typeof entry.updated[0] === 'string' ? entry.updated[0] : entry.updated[0]._;
//           pubDate = new Date(dateStr);
//         }
        
//         return {
//           title: title,
//           link: link,
//           content: textContent.trim(),
//           image: imageUrl || null,
//           pubDate: pubDate
//         };
//       });
//     }

//     return items;
//   } catch (err) {
//     console.warn('fetchRss failed', url, err.message);
//     return [];
//   }
// }

// module.exports = { fetchRss };





//past code:-
// const axios = require('axios');
// const xml2js = require('xml2js');
// const cheerio = require('cheerio');

// async function fetchRss(url) {
//   try {
//     const res = await axios.get(url, { timeout: 10000, headers: { 'User-Agent': process.env.SCRAPER_USER_AGENT } });
//     const parsed = await xml2js.parseStringPromise(res.data);
    
//     const items = (parsed?.rss?.channel?.[0]?.item || []).map(i => {
//       let rawContent = i.description?.[0] || i['content:encoded']?.[0] || '';
//       const $ = cheerio.load(rawContent);
//       const textContent = $('p, h1, h2, h3').slice(0, 5).map((_, el) => $(el).text()).get().join(' ');
//       return {
//         title: i.title?.[0] || '',
//         link: i.link?.[0] || '',
//         content: textContent.trim()
//       };
//     });

//     return items;
//   } catch (err) {
//     console.warn('fetchRss failed', url, err.message);
//     return [];
//   }
// }

// module.exports = { fetchRss };
