#!/usr/bin/env node

const mongoose = require('mongoose');
const Update = require('./models/Update');
const Competitor = require('./models/Competitor');

async function checkUpdates() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/competitor_monitor_db');
    
    console.log('\n📊 Update Status Report');
    console.log('═'.repeat(60));
    
    // Get all competitors
    const competitors = await Competitor.find({ active: true });
    
    for (const comp of competitors) {
      const count = await Update.countDocuments({ competitor: comp._id });
      const recent = await Update.findOne({ competitor: comp._id }).sort({ detectedAt: -1 });
      
      console.log(`\n🔹 ${comp.name}`);
      console.log(`   Total Updates: ${count}`);
      if (recent) {
        console.log(`   Latest: ${recent.title.substring(0, 50)}...`);
        console.log(`   Time: ${recent.detectedAt}`);
      }
    }
    
    // Overall stats
    const totalUpdates = await Update.countDocuments();
    const latestUpdate = await Update.findOne().sort({ detectedAt: -1 });
    
    console.log(`\n${'═'.repeat(60)}`);
    console.log(`📈 Total Updates in Database: ${totalUpdates}`);
    if (latestUpdate) {
      console.log(`⏱️  Latest Update: ${latestUpdate.detectedAt}`);
    }
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

checkUpdates();
