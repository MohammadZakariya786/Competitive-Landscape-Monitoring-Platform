const cron = require('node-cron');
const Competitor = require('../models/Competitor');
const Update = require('../models/Update');
const { scrapeWebsite } = require('../services/scraper');
const { fetchRss, scrapeArticleImage } = require('../services/socialScraper');
const { detectChange } = require('../services/changeDetector');
const { classify } = require('../services/classifier');
const { detectTrend } = require('../services/trendDetector');

async function processHtmlUpdate(comp, site) {
  const last = await Update.findOne({ competitor: comp._id }).sort({ detectedAt: -1 });
  const prevContent = last?.raw?.site?.content || '';
  const { changed, summary } = detectChange(prevContent, site.content);

  if (!changed) return;

  const cls = classify(`${site.title || ''} ${site.content || ''}`);
  
  // Build summary: prefer actual content, fallback to title and change summary
  let summaryText = '';
  if (site.content && site.content.length > 50) {
    summaryText = site.content.slice(0, 500);
  } else if (site.title) {
    summaryText = site.title;
  } else {
    summaryText = summary;
  }

  const newUpd = new Update({
    competitor: comp._id,
    userId: comp.userId, //u can comment it also for backup
    title: site.title || comp.name,
    summary: summaryText,
    url: site.url,
    image: site.image || null, // Add image from HTML scrape
    type: cls.type,
    impact: cls.impact,
    raw: { site },
    detectedAt: new Date(),
  });

  await newUpd.save();
  console.log('Saved HTML update for', comp.name, '- Summary:', summaryText.slice(0, 50) + '...');
}

async function processRssUpdate(comp, rssItem) {
  const exists = await Update.findOne({ competitor: comp._id, 'raw.rssItem.link': rssItem.link });
  if (exists) return;

  const cls = classify(`${rssItem.title} ${rssItem.content || ''}`);
  
  // Use publication date from RSS if available, otherwise use current time
  const detectionDate = rssItem.pubDate && !isNaN(rssItem.pubDate) ? rssItem.pubDate : new Date();
  
  // If no image, try to scrape from article page
  let imageUrl = rssItem.image;
  if (!imageUrl && rssItem.link) {
    imageUrl = await scrapeArticleImage(rssItem.link);
  }
  
  const newUpd = new Update({
    competitor: comp._id,
    userId: comp.userId,// u can comment it for backup
    title: rssItem.title,
    summary: (rssItem.content || rssItem.title).slice(0, 500),
    url: rssItem.link,
    image: imageUrl || null,
    type: cls.type,
    impact: cls.impact,
    raw: { rssItem },
    detectedAt: detectionDate,
  });

  await newUpd.save();
  console.log('Saved RSS update for', comp.name, rssItem.title);
}

/**
 * Run scan for all competitors OR only a subset (instant scan)
 * @param {Array} competitors Optional array of competitor documents
 */
async function runScan(competitors = null) {
  try {
    const comps = competitors || await Competitor.find({ active: true });

    for (const comp of comps) {
      try {
        if (comp.rss) {
          const items = await fetchRss(comp.rss);
          for (const item of items) await processRssUpdate(comp, item);
        } else {
          const site = await scrapeWebsite(comp);
          await processHtmlUpdate(comp, site);
        }
      } catch (err) {
        console.warn(`Error scanning competitor ${comp.name}: ${err.message}`);
      }
    }

    // Detect trends in last 24h
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recent = await Update.find({ detectedAt: { $gte: oneDayAgo } }).sort({ detectedAt: -1 }).limit(200);
    const { trend, reason } = detectTrend(recent);
    if (trend) console.log('Trend detected:', reason);

  } catch (err) {
    console.error('runScan error', err.message);
  }
}

// Schedule cron job for every 10 minutes
function scheduleJobs() {
  const cronExpr = process.env.CRON_SCHEDULE || '*/10 * * * *';
  cron.schedule(cronExpr, () => {
    console.log('Cron job running at', new Date().toISOString());
    runScan();
  });

  // Run once immediately on server startup
  setTimeout(() => runScan(), 2000);
}

module.exports = { scheduleJobs, runScan };


//backup code:-

// const cron = require('node-cron');
// const Competitor = require('../models/Competitor');
// const Update = require('../models/Update');
// const { scrapeWebsite } = require('../services/scraper');
// const { fetchRss, scrapeArticleImage } = require('../services/socialScraper');
// const { detectChange } = require('../services/changeDetector');
// const { classify } = require('../services/classifier');
// const { detectTrend } = require('../services/trendDetector');

// async function processHtmlUpdate(comp, site) {
//   const last = await Update.findOne({ competitor: comp._id }).sort({ detectedAt: -1 });
//   const prevContent = last?.raw?.site?.content || '';
//   const { changed, summary } = detectChange(prevContent, site.content);

//   if (!changed) return;

//   const cls = classify(`${site.title || ''} ${site.content || ''}`);
  
//   // Build summary: prefer actual content, fallback to title and change summary
//   let summaryText = '';
//   if (site.content && site.content.length > 50) {
//     summaryText = site.content.slice(0, 500);
//   } else if (site.title) {
//     summaryText = site.title;
//   } else {
//     summaryText = summary;
//   }

//   const newUpd = new Update({
//     competitor: comp._id,
//     title: site.title || comp.name,
//     summary: summaryText,
//     url: site.url,
//     image: site.image || null, // Add image from HTML scrape
//     type: cls.type,
//     impact: cls.impact,
//     raw: { site },
//     detectedAt: new Date(),
//   });

//   await newUpd.save();
//   console.log('Saved HTML update for', comp.name, '- Summary:', summaryText.slice(0, 50) + '...');
// }

// async function processRssUpdate(comp, rssItem) {
//   const exists = await Update.findOne({ competitor: comp._id, 'raw.rssItem.link': rssItem.link });
//   if (exists) return;

//   const cls = classify(`${rssItem.title} ${rssItem.content || ''}`);
  
//   // Use publication date from RSS if available, otherwise use current time
//   const detectionDate = rssItem.pubDate && !isNaN(rssItem.pubDate) ? rssItem.pubDate : new Date();
  
//   const newUpd = new Update({
//     competitor: comp._id,
//     title: rssItem.title,
//     summary: (rssItem.content || rssItem.title).slice(0, 500),
//     url: rssItem.link,
//     image: rssItem.image || null, // Add image from RSS
//     type: cls.type,
//     impact: cls.impact,
//     raw: { rssItem },
//     detectedAt: detectionDate,
//   });

//   await newUpd.save();
//   console.log('Saved RSS update for', comp.name, rssItem.title);
// }

// /**
//  * Run scan for all competitors OR only a subset (instant scan)
//  * @param {Array} competitors Optional array of competitor documents
//  */
// async function runScan(competitors = null) {
//   try {
//     const comps = competitors || await Competitor.find({ active: true });

//     for (const comp of comps) {
//       try {
//         if (comp.rss) {
//           const items = await fetchRss(comp.rss);
//           for (const item of items) await processRssUpdate(comp, item);
//         } else {
//           const site = await scrapeWebsite(comp);
//           await processHtmlUpdate(comp, site);
//         }
//       } catch (err) {
//         console.warn(`Error scanning competitor ${comp.name}: ${err.message}`);
//       }
//     }

//     // Detect trends in last 24h
//     const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
//     const recent = await Update.find({ detectedAt: { $gte: oneDayAgo } }).sort({ detectedAt: -1 }).limit(200);
//     const { trend, reason } = detectTrend(recent);
//     if (trend) console.log('Trend detected:', reason);

//   } catch (err) {
//     console.error('runScan error', err.message);
//   }
// }

// // Schedule cron job for every 10 minutes
// function scheduleJobs() {
//   const cronExpr = process.env.CRON_SCHEDULE || '*/10 * * * *';
//   cron.schedule(cronExpr, () => {
//     console.log('Cron job running at', new Date().toISOString());
//     runScan();
//   });

//   // Run once immediately on server startup
//   setTimeout(() => runScan(), 2000);
// }

// module.exports = { scheduleJobs, runScan };






// past code:-
// // services/cronScanner.js
// const cron = require('node-cron');
// const Competitor = require('../models/Competitor');
// const Update = require('../models/Update');
// const { scrapeWebsite } = require('../services/scraper');
// const { fetchRss } = require('../services/socialScraper');
// const { detectChange } = require('../services/changeDetector');
// const { classify } = require('../services/classifier');
// const { detectTrend } = require('../services/trendDetector');

// async function processHtmlUpdate(comp, site) {
//   const last = await Update.findOne({ competitor: comp._id }).sort({ detectedAt: -1 });
//   const prevContent = last?.raw?.site?.content || '';
//   const { changed, summary } = detectChange(prevContent, site.content);

//   if (!changed) return;

//   const cls = classify(`${site.title || ''} ${site.content || ''}`);
//   const newUpd = new Update({
//     competitor: comp._id,
//     title: site.title || comp.name,
//     summary: summary + (site.title ? `: ${site.title}` : ''),
//     url: site.url,
//     type: cls.type,
//     impact: cls.impact,
//     raw: { site },
//     detectedAt: new Date(),
//   });

//   await newUpd.save();
//   console.log('Saved HTML update for', comp.name);
// }

// async function processRssUpdate(comp, rssItem) {
//   const exists = await Update.findOne({ competitor: comp._id, 'raw.rssItem.link': rssItem.link });
//   if (exists) return;

//   const cls = classify(`${rssItem.title} ${rssItem.content || ''}`);
//   const newUpd = new Update({
//     competitor: comp._id,
//     title: rssItem.title,
//     summary: (rssItem.content || rssItem.title).slice(0, 500),
//     url: rssItem.link,
//     type: cls.type,
//     impact: cls.impact,
//     raw: { rssItem },
//     detectedAt: new Date(),
//   });

//   await newUpd.save();
//   console.log('Saved RSS update for', comp.name, rssItem.title);
// }

// async function runScan() {
//   try {
//     const comps = await Competitor.find({ active: true });

//     for (const comp of comps) {
//       try {
//         if (comp.rss) {
//           // RSS exists → fetch RSS updates
//           const items = await fetchRss(comp.rss);
//           for (const item of items) await processRssUpdate(comp, item);
//         } else {
//           // No RSS → scrape HTML
//           const site = await scrapeWebsite(comp);
//           await processHtmlUpdate(comp, site);
//         }
//       } catch (err) {
//         console.warn(`Error scanning competitor ${comp.name}: ${err.message}`);
//       }
//     }

//     // Detect trends in last 24h
//     const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
//     const recent = await Update.find({ detectedAt: { $gte: oneDayAgo } }).sort({ detectedAt: -1 }).limit(200);
//     const { trend, reason } = detectTrend(recent);
//     if (trend) console.log('Trend detected:', reason);

//   } catch (err) {
//     console.error('runScan error', err.message);
//   }
// }

// // Schedule cron job
// function scheduleJobs() {
//   const cronExpr = process.env.CRON_SCHEDULE || '*/10 * * * *'; // every 10 minutes
//   cron.schedule(cronExpr, () => {
//     console.log('Cron job running at', new Date().toISOString());
//     runScan();
//   });

//   // Run once immediately on startup
//   setTimeout(() => runScan(), 2000);
// }

// module.exports = { scheduleJobs, runScan };
