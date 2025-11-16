import React, { useEffect, useState, useMemo } from 'react';
import { fetchRecentUpdates } from '../api/insightsAPI';
import { aggregateByCompetitor, getComparativeMetrics, getCompetitorComparisons } from '../utils/analysisUtils';

export default function CompetitorCompare() {
  const [competitors, setCompetitors] = useState([]);
  const [selectedRef, setSelectedRef] = useState(0);

  useEffect(() => { load(); }, []);

  async function load() {
    const res = await fetchRecentUpdates();
    if (!res.success) return;
    const ups = res.data.updates || [];
    const agg = aggregateByCompetitor(ups);
    setCompetitors(agg);
  }

  const metrics = useMemo(() => getComparativeMetrics(competitors), [competitors]);
  const comparisons = useMemo(() => getCompetitorComparisons(competitors, selectedRef), [competitors, selectedRef]);

  return (
    <div className="animate-fadeIn space-y-6">
      <div className="card border-b border-slate-200 pb-4">
        <h3 className="text-2xl font-semibold mb-2">Competitor Comparison Analysis</h3>
        <p className="text-sm text-slate-600">
          Detailed breakdown of competitive activity with accurate metrics from all monitored data sources
        </p>
      </div>

      {competitors.length === 0 ? (
        <div className="card small-muted text-center py-8">
          <p>No competitor data available</p>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="card bg-linear-to-br from-indigo-50 to-slate-50 border border-indigo-200">
              <div className="text-sm text-indigo-600 font-medium">Total Competitors</div>
              <div className="text-3xl font-bold text-indigo-700 mt-2">{competitors.length}</div>
              <div className="text-xs text-indigo-600 mt-2">Actively monitored</div>
            </div>

            <div className="card bg-linear-to-br from-blue-50 to-slate-50 border border-blue-200">
              <div className="text-sm text-blue-600 font-medium">Total Updates</div>
              <div className="text-3xl font-bold text-blue-700 mt-2">{metrics.totalUpdates}</div>
              <div className="text-xs text-blue-600 mt-2">Detected across all sources</div>
            </div>

            <div className="card bg-linear-to-br from-red-50 to-slate-50 border border-red-200">
              <div className="text-sm text-red-600 font-medium">High-Impact</div>
              <div className="text-3xl font-bold text-red-700 mt-2">{metrics.totalHighImpact}</div>
              <div className="text-xs text-red-600 mt-2">Critical competitive moves</div>
            </div>

            <div className="card bg-linear-to-br from-amber-50 to-slate-50 border border-amber-200">
              <div className="text-sm text-amber-600 font-medium">Avg Score</div>
              <div className="text-3xl font-bold text-amber-700 mt-2">{metrics.avgScore}</div>
              <div className="text-xs text-amber-600 mt-2">Average competitor influence</div>
            </div>
          </div>

          {/* Top Competitors Overview */}
          <div className="card">
            <h4 className="text-lg font-semibold mb-4">🏆 Competitor Rankings</h4>
            <div className="text-xs text-slate-600 mb-4 p-3 bg-slate-50 rounded">
              <strong>Score Calculation:</strong> High-impact updates = 5 pts, Medium = 3 pts, Low = 1 pt. 
              Score reflects overall competitive intensity and market influence.
            </div>
            <div className="space-y-3">
              {competitors.slice(0, 10).map((comp, idx) => (
                <div
                  key={comp.id || comp.name}
                  className="border border-slate-200 hover:border-indigo-300 hover:shadow-md transition rounded-lg p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center">
                          #{idx + 1}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800">{comp.name}</div>
                          <div className="text-xs text-slate-500">{comp.website}</div>
                        </div>
                      </div>

                      {/* Score Bar */}
                      <div className="mt-2 mb-1">
                        <div className="text-xs font-medium text-slate-600">Impact Score</div>
                        <div className="w-full bg-slate-200 rounded-full h-2.5 mt-1 overflow-hidden">
                          <div
                            className="h-full bg-indigo-500 rounded-full transition-all"
                            style={{ width: `${Math.min((comp.score / metrics.scoreRange.max) * 100, 100)}%` }}
                          />
                        </div>
                        <div className="text-xs text-slate-600 mt-1">
                          Score: <span className="font-bold">{comp.score}</span> 
                          ({comp.count} updates, {comp.avgDaysActive}d since last)
                        </div>
                      </div>

                      {/* Type Breakdown */}
                      <div className="text-xs text-slate-600 mt-2 flex flex-wrap gap-2">
                        {comp.pricing > 0 && <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">💰 {comp.pricing} pricing</span>}
                        {comp.release > 0 && <span className="px-2 py-1 bg-green-100 text-green-700 rounded">🚀 {comp.release} release</span>}
                        {comp.campaign > 0 && <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded">📢 {comp.campaign} campaign</span>}
                        {comp.feature > 0 && <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded">✨ {comp.feature} feature</span>}
                      </div>
                    </div>

                    {/* Impact Badges */}
                    <div className="flex flex-col gap-2 ml-4">
                      <div className="px-3 py-2 bg-red-100 text-red-700 rounded-lg text-center min-w-[70px]">
                        <div className="text-xs font-semibold">High</div>
                        <div className="text-lg font-bold">{comp.high}</div>
                      </div>
                      <div className="px-3 py-2 bg-yellow-100 text-yellow-700 rounded-lg text-center min-w-[70px]">
                        <div className="text-xs font-semibold">Med</div>
                        <div className="text-lg font-bold">{comp.medium}</div>
                      </div>
                      <div className="px-3 py-2 bg-green-100 text-green-700 rounded-lg text-center min-w-[70px]">
                        <div className="text-xs font-semibold">Low</div>
                        <div className="text-lg font-bold">{comp.low}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Comparison Matrix */}
          <div className="card">
            <h4 className="text-lg font-semibold mb-4">📊 Competitive Comparison Matrix</h4>
            <div className="text-xs text-slate-600 mb-4 p-3 bg-slate-50 rounded">
              <strong>Compare all competitors against:</strong> Select a reference competitor to see how others stack up
            </div>
            
            <div className="mb-4">
              <label className="text-sm font-medium text-slate-700 block mb-2">Reference Competitor</label>
              <select
                value={selectedRef}
                onChange={(e) => setSelectedRef(Number(e.target.value))}
                className="w-full md:w-64 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {competitors.map((c, i) => (
                  <option key={c.id || c.name} value={i}>
                    {c.name} (Score: {c.score})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {comparisons.map((comp, idx) => (
                <div
                  key={comp.competitor}
                  className={`border rounded-lg p-4 ${
                    comp.isHigher ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-semibold text-slate-800">{comp.competitor}</div>
                    <div className={`text-sm font-bold ${comp.isHigher ? 'text-red-700' : 'text-green-700'}`}>
                      {comp.isHigher ? '↑' : '↓'} vs {comp.vs}
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Score Index</span>
                      <div className="font-bold text-slate-800">{comp.scoreIndex}%</div>
                    </div>
                    <div className="w-full bg-slate-200 rounded h-2">
                      <div
                        className={`h-full rounded transition-all ${comp.scoreIndex >= 100 ? 'bg-red-500' : 'bg-green-500'}`}
                        style={{ width: `${Math.min(comp.scoreIndex, 100)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-300">
                      <span className="text-slate-600">Activity Index</span>
                      <div className="font-bold text-slate-800">{comp.activityIndex}%</div>
                    </div>
                    <div className="w-full bg-slate-200 rounded h-2">
                      <div
                        className={`h-full rounded transition-all ${comp.activityIndex >= 100 ? 'bg-orange-500' : 'bg-blue-500'}`}
                        style={{ width: `${Math.min(comp.activityIndex, 100)}%` }}
                      />
                    </div>

                    <div className="pt-2 border-t border-slate-300 mt-2">
                      <div className={`text-xs font-semibold ${comp.scoreChange > 0 ? 'text-red-700' : 'text-green-700'}`}>
                        Score change: {comp.scoreChange > 0 ? '+' : ''}{comp.scoreChange}%
                      </div>
                      <div className={`text-xs font-semibold ${comp.countChange > 0 ? 'text-red-700' : 'text-green-700'}`}>
                        Activity change: {comp.countChange > 0 ? '+' : ''}{comp.countChange}%
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Insights Box */}
          <div className="card border-l-4 border-indigo-500 bg-indigo-50">
            <h4 className="text-lg font-semibold text-indigo-900 mb-3">💡 Quick Insights</h4>
            <div className="space-y-2 text-sm text-indigo-800">
              <p>
                ✓ <strong>{metrics.topByScore.name}</strong> leads with the highest impact score ({metrics.topByScore.score})
              </p>
              <p>
                ✓ <strong>{metrics.topByActivity.name}</strong> is most active with {metrics.topByActivity.count} updates
              </p>
              <p>
                ✓ {metrics.totalHighImpact} high-impact moves detected across competitors
              </p>
              <p>
                ✓ Average competitor score: {metrics.avgScore} (ranging from {metrics.scoreRange.min} to {metrics.scoreRange.max})
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}


//

// import React, { useEffect, useState } from 'react';
// import { fetchRecentUpdates } from '../api/insightsAPI';

// export default function CompetitorCompare() {
//   const [data, setData] = useState([]);

//   useEffect(() => { load(); }, []);

//   async function load() {
//     const res = await fetchRecentUpdates();
//     if (!res.success) return;

//     const ups = res.data.updates || [];
//     const map = {};

//     ups.forEach(u => {
//       const key = u.competitor?.name || (u.raw?.site?.url || 'Unknown');

//       if (!map[key]) {
//         map[key] = {
//           name: key,
//           count: 0,
//           score: 0,
//           high: 0,
//           medium: 0,
//           low: 0
//         };
//       }

//       map[key].count++;

//       if (u.impact === 'high') { map[key].score += 5; map[key].high++; }
//       else if (u.impact === 'medium') { map[key].score += 3; map[key].medium++; }
//       else { map[key].score += 1; map[key].low++; }
//     });

//     setData(Object.values(map).sort((a, b) => b.score - a.score));
//   }

//   return (
//     <div className="animate-fadeIn">
//       <h3 className="text-xl font-semibold mb-4">Competitor Comparison</h3>

//       <div className="space-y-4">
//         {data.length === 0 && (
//           <div className="card small-muted">No data available</div>
//         )}

//         {data.map((row, index) => (
//           <div
//             key={row.name}
//             className="card border border-slate-200 hover:shadow-lg transition rounded-xl p-5"
//           >
//             <div className="flex items-center justify-between">
//               {/* Left */}
//               <div>
//                 <div className="flex items-center gap-3">
//                   <div className="text-2xl font-bold text-slate-700">
//                     #{index + 1}
//                   </div>
//                   <div>
//                     <div className="text-lg font-semibold">{row.name}</div>
//                     <div className="text-sm text-slate-500">
//                       {row.count} total updates
//                     </div>
//                   </div>
//                 </div>

//                 {/* Score Bar */}
//                 <div className="mt-3 w-64 h-2 bg-slate-200 rounded-full overflow-hidden">
//                   <div
//                     className="h-full bg-indigo-500 rounded-full transition-all"
//                     style={{ width: `${Math.min(row.score * 4, 100)}%` }}
//                   ></div>
//                 </div>

//                 <div className="text-sm text-slate-500 mt-1">
//                   Score: <span className="font-medium">{row.score}</span>
//                 </div>
//               </div>

//               {/* Right Side Badges */}
//               <div className="flex gap-3 text-center">

//                 <div className="px-3 py-2 bg-red-100 text-red-700 rounded-lg">
//                   <div className="text-sm font-semibold">High</div>
//                   <div className="text-lg">{row.high}</div>
//                 </div>

//                 <div className="px-3 py-2 bg-yellow-100 text-yellow-700 rounded-lg">
//                   <div className="text-sm font-semibold">Medium</div>
//                   <div className="text-lg">{row.medium}</div>
//                 </div>

//                 <div className="px-3 py-2 bg-green-100 text-green-700 rounded-lg">
//                   <div className="text-sm font-semibold">Low</div>
//                   <div className="text-lg">{row.low}</div>
//                 </div>

//               </div>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }
