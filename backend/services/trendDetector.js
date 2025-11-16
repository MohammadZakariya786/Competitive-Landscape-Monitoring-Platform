function detectTrend(recentUpdates = []) {
  if (!Array.isArray(recentUpdates) || recentUpdates.length < 3) return { trend: false, reason: '' };
  const byType = recentUpdates.reduce((acc, u) => {
    acc[u.type] = (acc[u.type] || 0) + 1;
    return acc;
  }, {});
  for (const [type, count] of Object.entries(byType)) {
    if (count >= 3) return { trend: true, reason: `${count} ${type} updates in last 24h`, type };
  }
  return { trend: false, reason: '' };
}

module.exports = { detectTrend };
