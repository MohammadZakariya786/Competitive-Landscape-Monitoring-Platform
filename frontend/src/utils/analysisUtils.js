/**
 * Advanced analysis utilities for competitor comparison
 * Extracts accurate metrics from raw update data
 */

/**
 * Aggregates updates by competitor with detailed metrics
 */
export function aggregateByCompetitor(updates = []) {
  const map = {};

  updates.forEach(u => {
    const competitorId = u.competitor?._id || u.competitor?.id || 'unknown';
    const competitorName = u.competitor?.name || (u.raw?.site?.url || 'Unknown');

    if (!map[competitorId]) {
      map[competitorId] = {
        id: competitorId,
        name: competitorName,
        website: u.competitor?.website || '',
        count: 0,
        score: 0,
        high: 0,
        medium: 0,
        low: 0,
        pricing: 0,
        release: 0,
        campaign: 0,
        feature: 0,
        other: 0,
        lastUpdate: null,
        recentTitles: [],
        avgDaysActive: 0
      };
    }

    const comp = map[competitorId];
    comp.count++;

    // Impact scoring
    if (u.impact === 'high') {
      comp.score += 5;
      comp.high++;
    } else if (u.impact === 'medium') {
      comp.score += 3;
      comp.medium++;
    } else {
      comp.score += 1;
      comp.low++;
    }

    // Type counting
    if (u.type) comp[u.type]++;

    // Track recent updates
    if (comp.recentTitles.length < 5) {
      comp.recentTitles.push(u.title || 'Untitled');
    }

    // Track latest update
    const detectedTime = new Date(u.detectedAt).getTime();
    if (!comp.lastUpdate || detectedTime > new Date(comp.lastUpdate).getTime()) {
      comp.lastUpdate = u.detectedAt;
    }
  });

  // Calculate days active
  const now = Date.now();
  Object.values(map).forEach(comp => {
    if (comp.lastUpdate) {
      comp.avgDaysActive = Math.round((now - new Date(comp.lastUpdate).getTime()) / (1000 * 60 * 60 * 24) * 10) / 10;
    }
  });

  return Object.values(map).sort((a, b) => b.score - a.score);
}

/**
 * Calculates comparative metrics between competitors
 */
export function getComparativeMetrics(competitors = []) {
  if (competitors.length === 0) return {};

  const metrics = {
    topByScore: competitors[0],
    topByActivity: competitors.reduce((a, b) => (a.count > b.count ? a : b)),
    topByHighImpact: competitors.reduce((a, b) => (a.high > b.high ? a : b)),
    avgScore: Math.round((competitors.reduce((sum, c) => sum + c.score, 0) / competitors.length) * 10) / 10,
    totalUpdates: competitors.reduce((sum, c) => sum + c.count, 0),
    totalHighImpact: competitors.reduce((sum, c) => sum + c.high, 0),
    scoreRange: {
      min: competitors[competitors.length - 1]?.score || 0,
      max: competitors[0]?.score || 0
    }
  };

  return metrics;
}

/**
 * Generates time-series data for trend analysis
 */
export function generateTimeSeriesData(updates = [], days = 14) {
  const now = new Date();
  const dates = {};

  // Initialize all dates
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    dates[dateStr] = {};
  }

  // Group updates by date and competitor
  updates.forEach(u => {
    const dateStr = new Date(u.detectedAt).toISOString().split('T')[0];
    if (dates[dateStr]) {
      const compName = u.competitor?.name || 'Unknown';
      if (!dates[dateStr][compName]) {
        dates[dateStr][compName] = { count: 0, highCount: 0, totalScore: 0 };
      }
      dates[dateStr][compName].count++;
      if (u.impact === 'high') dates[dateStr][compName].highCount++;
      if (u.impact === 'high') dates[dateStr][compName].totalScore += 5;
      else if (u.impact === 'medium') dates[dateStr][compName].totalScore += 3;
      else dates[dateStr][compName].totalScore += 1;
    }
  });

  return dates;
}

/**
 * Analyzes update types distribution
 */
export function getTypeDistribution(competitors = []) {
  const types = {
    pricing: 0,
    release: 0,
    campaign: 0,
    feature: 0,
    other: 0
  };

  competitors.forEach(c => {
    Object.keys(types).forEach(t => {
      types[t] += c[t] || 0;
    });
  });

  return types;
}

/**
 * Generates AI-style insights with competitor-specific details
 */
export function generateDetailedInsights(competitors = [], updates = []) {
  const metrics = getComparativeMetrics(competitors);
  const typeDistribution = getTypeDistribution(competitors);

  const insights = [];

  // Top performer insight
  if (metrics.topByScore) {
    insights.push({
      type: 'leader',
      title: 'Activity Leader',
      description: `${metrics.topByScore.name} leads with a score of ${metrics.topByScore.score} from ${metrics.topByScore.count} updates`,
      data: metrics.topByScore
    });
  }

  // High-impact insight
  if (metrics.topByHighImpact) {
    insights.push({
      type: 'impact',
      title: 'Most Impactful',
      description: `${metrics.topByHighImpact.name} has ${metrics.topByHighImpact.high} high-impact updates, showing significant market activity`,
      data: metrics.topByHighImpact
    });
  }

  // Activity level insight
  if (metrics.topByActivity) {
    insights.push({
      type: 'activity',
      title: 'Most Active',
      description: `${metrics.topByActivity.name} has the most updates (${metrics.topByActivity.count}), indicating continuous market engagement`,
      data: metrics.topByActivity
    });
  }

  // Type-based insight
  const topType = Object.entries(typeDistribution).sort((a, b) => b[1] - a[1])[0];
  if (topType && topType[1] > 0) {
    insights.push({
      type: 'category',
      title: 'Dominant Update Type',
      description: `${topType[0].charAt(0).toUpperCase() + topType[0].slice(1)} updates are most common (${topType[1]} total), representing ${Math.round((topType[1] / metrics.totalUpdates) * 100)}% of all updates`,
      data: { type: topType[0], count: topType[1] }
    });
  }

  // Competitive pressure insight
  if (metrics.totalHighImpact > 0) {
    insights.push({
      type: 'pressure',
      title: 'Competitive Pressure',
      description: `Detected ${metrics.totalHighImpact} high-impact moves across competitors, indicating active competitive landscape`,
      data: { count: metrics.totalHighImpact }
    });
  }

  return insights;
}

/**
 * Calculates market share based on update frequency
 */
export function calculateActivityShare(competitors = []) {
  const total = competitors.reduce((sum, c) => sum + c.count, 0);
  return competitors.map(c => ({
    name: c.name,
    share: total > 0 ? Math.round((c.count / total) * 100) : 0,
    count: c.count
  }));
}

/**
 * Generates comparison summary for each competitor
 */
export function getCompetitorComparisons(competitors = [], referenceCompIndex = 0) {
  const ref = competitors[referenceCompIndex];
  if (!ref) return [];

  return competitors.map((comp, idx) => {
    const scoreRatio = ref.score > 0 ? (comp.score / ref.score * 100 - 100).toFixed(1) : 0;
    const countRatio = ref.count > 0 ? (comp.count / ref.count * 100 - 100).toFixed(1) : 0;

    return {
      competitor: comp.name,
      vs: ref.name,
      scoreIndex: Math.round((comp.score / ref.score) * 100),
      activityIndex: Math.round((comp.count / ref.count) * 100),
      scoreChange: scoreRatio,
      countChange: countRatio,
      isHigher: comp.score > ref.score,
      details: {
        compScore: comp.score,
        refScore: ref.score,
        compCount: comp.count,
        refCount: ref.count
      }
    };
  });
}
