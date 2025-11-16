import React, { useMemo } from 'react';
import { getComparativeMetrics, getTypeDistribution, calculateActivityShare } from '../utils/analysisUtils';

/**
 * Shows detailed comparison metrics with explanations
 * Displays what each metric means and why it matters
 */
export default function ComparisonMetrics({ competitors = [] }) {
  const metrics = useMemo(() => getComparativeMetrics(competitors), [competitors]);
  const typeDistribution = useMemo(() => getTypeDistribution(competitors), [competitors]);
  const activityShare = useMemo(() => calculateActivityShare(competitors), [competitors]);

  if (competitors.length === 0) {
    return (
      <div className="card small-muted">
        <p>No competitor data available for analysis</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Updates */}
        <div className="card border border-blue-100 bg-blue-50">
          <div className="text-sm text-blue-600 font-medium">Total Updates Detected</div>
          <div className="text-3xl font-bold text-blue-700 mt-2">{metrics.totalUpdates}</div>
          <div className="text-xs text-blue-600 mt-2">
            📊 Across {competitors.length} competitors in the monitoring period
          </div>
        </div>

        {/* Average Score */}
        <div className="card border border-indigo-100 bg-indigo-50">
          <div className="text-sm text-indigo-600 font-medium">Average Impact Score</div>
          <div className="text-3xl font-bold text-indigo-700 mt-2">{metrics.avgScore}</div>
          <div className="text-xs text-indigo-600 mt-2">
            ⚖️ Average competitor influence level (5=high impact)
          </div>
        </div>

        {/* High Impact Count */}
        <div className="card border border-red-100 bg-red-50">
          <div className="text-sm text-red-600 font-medium">High-Impact Updates</div>
          <div className="text-3xl font-bold text-red-700 mt-2">{metrics.totalHighImpact}</div>
          <div className="text-xs text-red-600 mt-2">
            ⚠️ Critical competitive moves requiring attention
          </div>
        </div>

        {/* Score Range */}
        <div className="card border border-amber-100 bg-amber-50">
          <div className="text-sm text-amber-600 font-medium">Score Range</div>
          <div className="text-3xl font-bold text-amber-700 mt-2">{metrics.scoreRange.min}–{metrics.scoreRange.max}</div>
          <div className="text-xs text-amber-600 mt-2">
            📈 Min to max competitor engagement levels
          </div>
        </div>

      </div>

      {/* Top Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* Top by Score */}
        {metrics.topByScore && (
          <div className="card border border-slate-200">
            <h4 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
              🏆 Top Influencer
            </h4>
            <div className="bg-linear-to-br from-indigo-50 to-slate-50 p-4 rounded-lg mb-3">
              <div className="text-2xl font-bold text-indigo-600">{metrics.topByScore.name}</div>
              <div className="text-sm text-slate-600 mt-1">Score: <span className="font-semibold">{metrics.topByScore.score}</span></div>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <p><strong>Why:</strong> Highest combined impact score</p>
              <p><strong>Updates:</strong> {metrics.topByScore.count} detected</p>
              <p><strong>High-impact:</strong> {metrics.topByScore.high} moves</p>
              <p className="mt-2 text-slate-500">Track this competitor closely for strategic insights and market trends.</p>
            </div>
          </div>
        )}

        {/* Top by Activity */}
        {metrics.topByActivity && (
          <div className="card border border-slate-200">
            <h4 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
              ⚡ Most Active
            </h4>
            <div className="bg-linear-to-br from-orange-50 to-slate-50 p-4 rounded-lg mb-3">
              <div className="text-2xl font-bold text-orange-600">{metrics.topByActivity.name}</div>
              <div className="text-sm text-slate-600 mt-1">Updates: <span className="font-semibold">{metrics.topByActivity.count}</span></div>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <p><strong>Why:</strong> Highest update frequency</p>
              <p><strong>Activity Rate:</strong> Most frequent in market</p>
              <p><strong>High-impact:</strong> {metrics.topByActivity.high} critical moves</p>
              <p className="mt-2 text-slate-500">High activity may indicate aggressive market strategy or frequent product iterations.</p>
            </div>
          </div>
        )}

        {/* Top by High Impact */}
        {metrics.topByHighImpact && (
          <div className="card border border-slate-200">
            <h4 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
              🎯 Most Impactful
            </h4>
            <div className="bg-linear-to-br from-red-50 to-slate-50 p-4 rounded-lg mb-3">
              <div className="text-2xl font-bold text-red-600">{metrics.topByHighImpact.name}</div>
              <div className="text-sm text-slate-600 mt-1">High-impact: <span className="font-semibold">{metrics.topByHighImpact.high}</span></div>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <p><strong>Why:</strong> Most significant competitive moves</p>
              <p><strong>Total updates:</strong> {metrics.topByHighImpact.count}</p>
              <p><strong>Impact ratio:</strong> {Math.round((metrics.topByHighImpact.high / metrics.topByHighImpact.count) * 100)}% are critical</p>
              <p className="mt-2 text-slate-500">This competitor is making strategic, high-impact decisions that may affect the market.</p>
            </div>
          </div>
        )}

      </div>

      {/* Update Type Distribution */}
      <div className="card border border-slate-200">
        <h4 className="font-semibold text-slate-700 mb-3">📋 Update Type Breakdown</h4>
        <div className="text-xs text-slate-600 mb-4">
          Shows what categories of competitive moves are most common across all monitored competitors
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {Object.entries(typeDistribution).map(([type, count]) => {
            const total = metrics.totalUpdates;
            const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
            const colors = {
              pricing: 'bg-blue-100 text-blue-700',
              release: 'bg-green-100 text-green-700',
              campaign: 'bg-purple-100 text-purple-700',
              feature: 'bg-indigo-100 text-indigo-700',
              other: 'bg-gray-100 text-gray-700'
            };
            const icons = {
              pricing: '💰',
              release: '🚀',
              campaign: '📢',
              feature: '✨',
              other: '📝'
            };
            return (
              <div key={type} className={`p-3 rounded-lg ${colors[type]}`}>
                <div className="text-lg">{icons[type]}</div>
                <div className="font-semibold text-sm capitalize mt-1">{type}</div>
                <div className="text-xs font-bold mt-1">{count}</div>
                <div className="text-xs opacity-75">{percentage}%</div>
              </div>
            );
          })}
        </div>
        <div className="text-xs text-slate-600 mt-4 p-3 bg-slate-50 rounded">
          <strong>What this means:</strong> Pricing updates indicate market price wars or changes. Releases mean new products/versions. 
          Campaigns suggest marketing pushes. Features show product development focus. Other catches misc. strategic moves.
        </div>
      </div>

      {/* Activity Share */}
      <div className="card border border-slate-200">
        <h4 className="font-semibold text-slate-700 mb-3">📊 Market Activity Share</h4>
        <div className="text-xs text-slate-600 mb-4">
          Percentage of total updates from each competitor (relative market engagement)
        </div>
        <div className="space-y-2">
          {activityShare.map((item, idx) => {
            const barWidth = Math.max(item.share, 3); // minimum 3% for visibility
            return (
              <div key={item.name}>
                <div className="flex items-center justify-between mb-1">
                  <div className="text-sm font-medium truncate flex-1">{item.name}</div>
                  <div className="text-sm font-semibold text-slate-700 ml-2">{item.share}%</div>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      idx % 5 === 0 ? 'bg-indigo-500' :
                      idx % 5 === 1 ? 'bg-orange-500' :
                      idx % 5 === 2 ? 'bg-emerald-500' :
                      idx % 5 === 3 ? 'bg-rose-500' : 'bg-sky-500'
                    }`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
                <div className="text-xs text-slate-500 mt-1">{item.count} updates</div>
              </div>
            );
          })}
        </div>
        <div className="text-xs text-slate-600 mt-4 p-3 bg-slate-50 rounded">
          <strong>Interpretation:</strong> Higher percentage means more frequent competitive activity. 
          This doesn't always correlate with impact—some competitors may have fewer but more significant moves.
        </div>
      </div>

    </div>
  );
}
