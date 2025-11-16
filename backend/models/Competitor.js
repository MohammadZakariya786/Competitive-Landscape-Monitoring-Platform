const mongoose = require('mongoose');

const CompetitorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  name: { type: String, required: true, trim: true },
  website: { type: String, required: true },
  rss: { type: String },
  selectors: { type: Object, default: {} },
  active: { type: Boolean, default: true }
}, { timestamps: true });


//backup
// const CompetitorSchema = new mongoose.Schema({
//   name: { type: String, required: true, trim: true },
//   website: { type: String, required: true },
//   rss: { type: String },   // optional RSS feed URL
//   selectors: { type: Object, default: {} }, // optional CSS selectors to target content
//   active: { type: Boolean, default: true }
// }, { timestamps: true });

module.exports = mongoose.model('Competitor', CompetitorSchema);
