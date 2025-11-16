function classify(text = '') {
  const t = (text || '').toLowerCase();

  if (/\b(price|discount|off|sale|₹|\$)\b/.test(t)) {
    return { type: 'pricing', impact: 'high' };
  }
  if (/\b(launch|released|introduc|coming soon|new)\b/.test(t)) {
    return { type: 'release', impact: 'high' };
  }
  if (/\b(campaign|promo|offer|advertis|marketing|campaign)\b/.test(t)) {
    return { type: 'campaign', impact: 'medium' };
  }
  if (/\b(update|patch|version|v[0-9]+|feature)\b/.test(t)) {
    return { type: 'feature', impact: 'medium' };
  }
  return { type: 'other', impact: 'low' };
}

module.exports = { classify };
