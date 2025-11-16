const crypto = require('crypto');

function hash(text = '') {
  return crypto.createHash('sha1').update(text || '').digest('hex');
}

function detectChange(prev = '', curr = '') {
  const p = (prev || '').trim();
  const c = (curr || '').trim();
  if (!p) {
    return { changed: true, summary: 'Initial content', diffScore: 1 };
  }
  if (hash(p) === hash(c)) return { changed: false, summary: 'No change', diffScore: 0 };

  const wp = new Set(p.toLowerCase().split(/\s+/).slice(0, 300));
  const wc = new Set(c.toLowerCase().split(/\s+/).slice(0, 300));
  let shared = 0;
  wc.forEach(w => { if (wp.has(w)) shared++; });
  const union = new Set([...wp, ...wc]).size || 1;
  const diffScore = 1 - (shared / union);
  const summary = diffScore > 0.25 ? 'Significant content change' : 'Minor content change';
  return { changed: diffScore > 0.05, summary, diffScore };
}

module.exports = { detectChange, hash };
