import React, { useMemo } from 'react';
import { generateDetailedInsights } from '../utils/analysisUtils';

/**
 * Advanced AI-style summary with competitor-specific insights
 * Shows what data means and why it's important
 */

function topKeywords(updates = [], limit = 10) {
  const freq = {};
  const stop = new Set(['the','and','for','that','this','with','from','are','was','will','have','has','but','not','its','it"s','their','they','them','who','what','which','new','more','your','out','about','into','can','or','up','do','be']);
  updates.forEach(u => {
    const text = `${u.title || ''} ${u.summary || ''}`.toLowerCase().replace(/[^\w\s]/g, ' ');
    text.split(/\s+/).forEach(w => {
      if (!w || w.length < 4) return;
      if (stop.has(w)) return;
      freq[w] = (freq[w] || 0) + 1;
    });
  });
  return Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0, limit).map(x=>x[0]);
}

function aggregateCompetitors(updates = []) {
  const map = {};
  updates.forEach(u => {
    const name = u.competitor?.name || 'Unknown';
    if (!map[name]) map[name] = { high: 0, medium: 0, low: 0, count: 0 };
    map[name].count++;
    if (u.impact === 'high') map[name].high++;
    else if (u.impact === 'medium') map[name].medium++;
    else map[name].low++;
  });
  return Object.entries(map).map(([name, data]) => ({ name, ...data }));
}

export default function InsightsAISummary({ updates = [] }) {
  const keywords = useMemo(() => topKeywords(updates), [updates]);
  const competitors = useMemo(() => aggregateCompetitors(updates), [updates]);
  const insights = useMemo(() => {
    // Generate competitor-aware insights
    const comps = competitors.sort((a, b) => (b.high + b.medium * 0.5) - (a.high + a.medium * 0.5));
    const totalHigh = competitors.reduce((sum, c) => sum + c.high, 0);
    const totalUpdates = updates.length;
    
    const bullets = [];
    
    if (comps.length > 0) {
      bullets.push(`Leading competitor: ${comps[0].name} with ${comps[0].count} updates and ${comps[0].high} high-impact moves`);
    }
    
    if (totalHigh > 0) {
      bullets.push(`${totalHigh} high-impact competitive moves detected—immediate strategic review recommended`);
    }
    
    const avgImpact = (competitors.reduce((sum, c) => sum + c.high, 0) / Math.max(competitors.length, 1)).toFixed(1);
    bullets.push(`Average high-impact rate: ${avgImpact} per competitor indicates moderate competitive pressure`);
    
    if (totalUpdates > 0) {
      const highRatio = Math.round((totalHigh / totalUpdates) * 100);
      bullets.push(`${highRatio}% of updates are high-impact—focus on these for strategic advantage`);
    }
    
    return bullets;
  }, [updates, competitors]);

  return (
    <div className="card">
      <h4 className="font-semibold mb-2 text-slate-800">🤖 Generated Insights</h4>
      <div className="small-muted mb-4 text-xs">
        Automated analysis of competitor activity with strategic recommendations
      </div>

      {/* Key Findings */}
      <div className="mb-4">
        <div className="text-sm font-medium text-slate-700 mb-2">📊 Key Findings</div>
        <div className="space-y-1">
          {insights.length === 0 ? (
            <div className="small-muted text-xs">No data to analyze yet</div>
          ) : (
            insights.map((b, i) => (
              <div key={i} className="text-xs text-slate-700 leading-relaxed py-1 pl-3 border-l-2 border-indigo-300">
                • {b}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Competitor Performance */}
      {competitors.length > 0 && (
        <div className="mb-4 p-3 bg-slate-50 rounded-lg">
          <div className="text-sm font-medium text-slate-700 mb-2">🎯 Competitor Hotspots</div>
          <div className="space-y-1">
            {competitors.sort((a, b) => (b.high + b.medium) - (a.high + a.medium)).slice(0, 5).map((comp, idx) => (
              <div key={comp.name} className="text-xs text-slate-700 flex items-center justify-between">
                <span>
                  {idx + 1}. <strong>{comp.name}</strong>
                  {comp.high > 0 && <span className="ml-1 px-1.5 py-0.5 bg-red-100 text-red-700 rounded text-xs font-semibold">{comp.high}⚠️</span>}
                </span>
                <span className="text-slate-500">{comp.count} updates</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Keywords Section */}
      <div className="mb-3">
        <div className="text-sm font-medium text-slate-700 mb-2">🔑 Key Market Terms</div>
        <div className="flex flex-wrap gap-2">
          {keywords.length === 0 && <div className="small-muted text-xs">No keywords identified yet</div>}
          {keywords.map((k, idx) => (
            <div
              key={k}
              className="px-2 py-1 bg-linear-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded text-xs font-medium text-indigo-700"
              title={`Mentioned ${updates.filter(u => (u.title + u.summary).toLowerCase().includes(k)).length} times`}
            >
              {k}
            </div>
          ))}
        </div>
      </div>

      {/* Info Box */}
      <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
        <div className="text-xs text-indigo-800">
          <strong>💡 What This Shows:</strong> This summary extracts key patterns from monitored competitor updates. 
          High-impact moves indicate strategic decisions. Key terms show market trends. Use this to inform your strategy.
        </div>
      </div>
    </div>
  );
}
