const mongoose = require('mongoose');

const UpdateSchema = new mongoose.Schema({
   userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  competitor: { type: mongoose.Schema.Types.ObjectId, ref: 'Competitor', required: true },
  title: { type: String },
  summary: { type: String },
  url: { type: String },
  image: { type: String }, // URL to image thumbnail
  type: { type: String, enum: ['pricing','release','campaign','feature','other'], default: 'other' },
  impact: { type: String, enum: ['low','medium','high'], default: 'low' },
  raw: { type: Object }, // raw payload from scraper
  detectedAt: { type: Date, default: Date.now }
  }, { timestamps: true });



  //backup
  // competitor: { type: mongoose.Schema.Types.ObjectId, ref: 'Competitor', required: true },
  // title: { type: String },
  // summary: { type: String },
  // url: { type: String },
  // image: { type: String }, // URL to image thumbnail
  // type: { type: String, enum: ['pricing','release','campaign','feature','other'], default: 'other' },
  // impact: { type: String, enum: ['low','medium','high'], default: 'low' },
  // raw: { type: Object }, // raw payload from scraper
  // detectedAt: { type: Date, default: Date.now }
// }, { timestamps: true });

module.exports = mongoose.model('Update', UpdateSchema);
