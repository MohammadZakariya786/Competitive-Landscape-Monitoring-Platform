#!/usr/bin/env node

/**
 * Test script to verify RSS parsing from all competitors
 * Run: node testRssParsing.js
 */

const axios = require('axios');
const xml2js = require('xml2js');
const cheerio = require('cheerio');

async function testFetchRss(url) {
  try {
    console.log(`\n📡 Testing RSS: ${url}`);
    console.log('═'.repeat(80));
    
    const res = await axios.get(url, { timeout: 10000 });
    const parsed = await xml2js.parseStringPromise(res.data);
    
    let items = [];
    
    // Check if it's RSS format
    if (parsed?.rss?.channel?.[0]?.item) {
      console.log('✅ Format: RSS');
      const rssItems = parsed.rss.channel[0].item || [];
      console.log(`📊 Total items in feed: ${rssItems.length}`);
      
      items = rssItems.map((i, idx) => {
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

        // Extract image
        let imageUrl = null;
        if (i['media:thumbnail']?.[0]?.$?.url) {
          imageUrl = i['media:thumbnail'][0].$.url;
        } else if (i['media:content']?.[0]?.$?.url && i['media:content'][0].$.medium === 'image') {
          imageUrl = i['media:content'][0].$.url;
        }

        return {
          index: idx + 1,
          title,
          link,
          hasImage: !!imageUrl,
          imageUrl
        };
      }).slice(0, 5); // Show first 5
    }
    // Check if it's Atom format
    else if (parsed?.feed?.entry) {
      console.log('✅ Format: Atom');
      const atomEntries = parsed.feed.entry || [];
      console.log(`📊 Total entries in feed: ${atomEntries.length}`);
      
      items = atomEntries.map((entry, idx) => {
        // Handle title
        let title = '';
        if (typeof entry.title?.[0] === 'string') {
          title = entry.title[0];
        } else if (entry.title?.[0]?._) {
          title = entry.title[0]._;
        } else {
          title = String(entry.title?.[0] || '');
        }
        title = title.replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim();

        // Extract link
        const linkElement = entry.link?.find(l => l.$.rel === 'alternate' || !l.$.rel);
        let link = linkElement?.$.href || entry.link?.[0]?.$.href || '';
        link = String(link).replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim();

        // Extract image
        let imageUrl = null;
        if (entry['media:thumbnail']?.[0]?.$?.url) {
          imageUrl = entry['media:thumbnail'][0].$.url;
        } else if (entry['media:content']?.[0]?.$?.url && entry['media:content'][0].$.medium === 'image') {
          imageUrl = entry['media:content'][0].$.url;
        }

        return {
          index: idx + 1,
          title,
          link,
          hasImage: !!imageUrl,
          imageUrl
        };
      }).slice(0, 5); // Show first 5
    }

    // Display results
    console.log('\n📋 First 5 Items:');
    items.forEach(item => {
      console.log(`  ${item.index}. ${item.title.substring(0, 60)}...`);
      console.log(`     Link: ${item.link.substring(0, 50)}...`);
      console.log(`     Image: ${item.hasImage ? '✅ ' + item.imageUrl?.substring(0, 50) : '❌'}`);
    });

    console.log(`\n✅ Successfully parsed ${items.length} items`);
    return { success: true, itemCount: items.length, items };

  } catch (err) {
    console.error(`❌ Error: ${err.message}`);
    return { success: false, error: err.message };
  }
}

async function runAllTests() {
  const feeds = [
    {
      name: 'Hindustan Times',
      url: 'https://tech.hindustantimes.com/rss/tech'
    },
    {
      name: 'WIRED',
      url: 'https://www.wired.com/feed/rss'
    },
    {
      name: 'TechCrunch',
      url: 'https://techcrunch.com/feed/'
    },
    {
      name: 'The Verge',
      url: 'https://www.theverge.com/rss/index.xml'
    },
    {
      name: 'GSMarena',
      url: 'https://www.gsmarena.com/rss-news-reviews.php3'
    }
  ];

  console.log('🧪 RSS Feed Parser Test Suite');
  console.log('═'.repeat(80));

  const results = [];
  for (const feed of feeds) {
    const result = await testFetchRss(feed.url);
    results.push({ name: feed.name, ...result });
    await new Promise(r => setTimeout(r, 1000)); // Wait between requests
  }

  // Summary
  console.log('\n\n📊 SUMMARY');
  console.log('═'.repeat(80));
  results.forEach(r => {
    const status = r.success ? '✅' : '❌';
    console.log(`${status} ${r.name}: ${r.success ? `${r.itemCount} items` : r.error}`);
  });

  const successCount = results.filter(r => r.success).length;
  console.log(`\n📈 Total: ${successCount}/${results.length} feeds parsed successfully`);
}

runAllTests().catch(console.error);
