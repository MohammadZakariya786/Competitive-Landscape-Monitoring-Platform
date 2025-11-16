import React, { useEffect, useState } from 'react';
import { fetchRecentUpdates } from '../api/insightsAPI';
import { aggregateByCompetitor, getComparativeMetrics, generateDetailedInsights, getTypeDistribution } from '../utils/analysisUtils';
import ScoreRadar from '../components/charts/ScoreRadar';
import BarRace from '../components/charts/BarRace';
import CompetitorTrend from '../components/charts/CompetitorTrend';
import ComparisonMetrics from '../components/ComparisonMetrics';
import InsightsAISummary from '../components/InsightsAISummary';
import Heatmap from '../components/Heatmap';
import { exportCSV, exportPDF } from "../utils/exportUtils";
import { ChartNoAxesCombined } from 'lucide-react';


export default function ComparisonDashboard() {
  const [updates, setUpdates] = useState([]);
  const [competitors, setCompetitors] = useState([]);
  const [insights, setInsights] = useState([]);

  useEffect(() => { load(); }, []);

  async function load() {
    const res = await fetchRecentUpdates();
    if (!res.success) return;
    const ups = res.data.updates || [];
    setUpdates(ups);

    const agg = aggregateByCompetitor(ups);
    setCompetitors(agg);
    
    const generatedInsights = generateDetailedInsights(agg, ups);
    setInsights(generatedInsights);
  }

  const metrics = aggregateByCompetitor(updates).reduce((acc, c) => {
    acc[c.name] = { name: c.name, count: c.count, score: c.score, high: c.high, medium: c.medium, low: c.low };
    return acc;
  }, {});
  const scores = Object.values(metrics).sort((a,b) => b.score - a.score);

  return (
    <div className="space-y-6 pb-6">
      {/* Dashboard Header */}
      <div className="card border-b border-slate-200 pb-4">
        <h2 className="text-3xl font-bold text-slate-800">📊 Competitive Landscape Dashboard</h2>
        <p className="text-slate-600 mt-2">
          Real-time analysis of competitor activity, market trends, and strategic insights from {competitors.length} monitored sources
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card border-l-4 border-indigo-500 bg-indigo-50">
          <div className="text-sm text-indigo-600 font-medium">Competitors Monitored</div>
          <div className="text-3xl font-bold text-indigo-700 mt-1">{competitors.length}</div>
          <div className="text-xs text-indigo-600 mt-2">Active tracking across multiple sources</div>
        </div>
        <div className="card border-l-4 border-blue-500 bg-blue-50">
          <div className="text-sm text-blue-600 font-medium">Total Updates Detected</div>
          <div className="text-3xl font-bold text-blue-700 mt-1">{updates.length}</div>
          <div className="text-xs text-blue-600 mt-2">Across all competitive sources</div>
        </div>
        <div className="card border-l-4 border-red-500 bg-red-50">
          <div className="text-sm text-red-600 font-medium">High-Impact Alerts</div>
          <div className="text-3xl font-bold text-red-700 mt-1">{updates.filter(u => u.impact === 'high').length}</div>
          <div className="text-xs text-red-600 mt-2">Critical competitive moves</div>
        </div>
      </div>

      {/* Top Insights Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* AI Insights Cards */}
          {insights.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.slice(0, 4).map((insight, idx) => (
                <div
                  key={idx}
                  className={`card border-l-4 p-4 ${
                    insight.type === 'leader' ? 'border-indigo-500 bg-indigo-50' :
                    insight.type === 'impact' ? 'border-red-500 bg-red-50' :
                    insight.type === 'activity' ? 'border-orange-500 bg-orange-50' :
                    insight.type === 'category' ? 'border-green-500 bg-green-50' :
                    'border-amber-500 bg-amber-50'
                  }`}
                >
                  <h5 className="font-semibold text-sm mb-1">{insight.title}</h5>
                  <p className="text-xs text-slate-700 leading-relaxed">{insight.description}</p>
                </div>
              ))}
            </div>
          )}

          {/* Charts Section */}
          <div className="card">
            <h3 className="text-xl font-semibold mb-4"><ChartNoAxesCombined color="#1430ff" size={30}/> Performance Analysis</h3>
            <p className="text-xs text-slate-600 mb-4">
              Visualizations showing competitor rankings, impact distribution, and activity trends
            </p>
          </div>

          <div className="space-y-4">
            <BarRace scores={scores} />
            <CompetitorTrend updates={updates} days={14} />
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-4">
          <ScoreRadar scores={scores} />
          <InsightsAISummary updates={updates} />
        </div>
      </div>

      {/* Detailed Comparison Section */}
      <div className="card border-t-2 border-indigo-500 pt-6">
        <h3 className="text-xl font-semibold mb-2">🔍 Detailed Competitor Metrics</h3>
        <p className="text-sm text-slate-600 mb-4">
          Comprehensive breakdown of competitor activity with explanations for each metric
        </p>
      </div>

      <ComparisonMetrics competitors={competitors} />

      {/* Heatmap */}
      <Heatmap updates={updates} />

      {/* Actions & Export */}
      <div className="card">
        <h4 className="font-semibold mb-4">📥 Export & Actions</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="text-sm font-medium text-slate-700 mb-2">Download Report</div>
            <div className="flex gap-2 font-bold">
              <button className="btn flex-1 bg-indigo-600 text-white hover:bg-indigo-700" onClick={() => exportCSV(scores)}>
                📊 Export CSV
              </button>
              <button className="btn flex-1 bg-slate-200 text-slate-800 hover:bg-slate-300" onClick={() => exportPDF(scores)}>
                📄 Download PDF
              </button>
            </div>
          </div>
          <div className="p-3 bg-blue-50 rounded border border-blue-200">
            <div className="text-sm font-medium text-blue-900 mb-1">💡 Quick Tips</div>
            <div className="text-xs text-blue-800 space-y-1">
              <p>• Check high-impact alerts for strategic threats</p>
              <p>• Compare trends to identify market shifts</p>
              <p>• Use keyword analysis for market trending topics</p>
            </div>
          </div>
        </div>
      </div>

      {/* Information Footer */}
      <div className="card bg-slate-50 border border-slate-200">
        <h4 className="font-semibold mb-2 text-slate-800">ℹ️ How This Dashboard Solves the Problem Statement</h4>
        <div className="text-sm text-slate-700 space-y-2">
          <p>
            ✅ <strong>Pull competitor updates automatically:</strong> The system fetches data from {competitors.length} monitored sources (RSS feeds, HTML scraping) every 10 minutes
          </p>
          <p>
            ✅ <strong>Classify updates:</strong> Each update is categorized as Pricing, Release, Campaign, Feature, or Other—helping you understand the type of competitive move
          </p>
          <p>
            ✅ <strong>Detect trends & patterns:</strong> The 14-day trend charts and AI insights identify recurring patterns in competitor behavior
          </p>
          <p>
            ✅ <strong>Notify users of high-impact moves:</strong> Red-flagged high-impact alerts highlight critical competitive actions that may affect your business
          </p>
          <p>
            ✅ <strong>Insights dashboard for decision-making:</strong> This dashboard provides comprehensive analysis with actionable insights to inform your strategy
          </p>
        </div>
      </div>
    </div>
  );
}


// 

// import React, { useEffect, useState } from 'react';
// import { fetchRecentUpdates } from '../api/insightsAPI';
// import ScoreRadar from '../components/charts/ScoreRadar';
// import BarRace from '../components/charts/BarRace';
// import CompetitorTrend from '../components/charts/CompetitorTrend';
// import InsightsAISummary from '../components/InsightsAISummary';
// import Heatmap from '../components/Heatmap';
// import { exportCSV, exportPDF } from "../utils/exportUtils";


// export default function ComparisonDashboard() {
//   const [updates, setUpdates] = useState([]);
//   const [scores, setScores] = useState([]);

//   useEffect(() => { load(); }, []);

//   async function load() {
//     const res = await fetchRecentUpdates();
//     if (!res.success) return;
//     const ups = res.data.updates || [];
//     setUpdates(ups);

//     // aggregate
//     const map = {};
//     ups.forEach(u => {
//       const key = u.competitor?.name || (u.raw?.site?.url || 'Unknown');
//       if (!map[key]) map[key] = { name: key, count:0, score:0, high:0, medium:0, low:0 };
//       map[key].count++;
//       if (u.impact === 'high') { map[key].score += 5; map[key].high++; }
//       else if (u.impact === 'medium') { map[key].score += 3; map[key].medium++; }
//       else { map[key].score += 1; map[key].low++; }
//     });
//     const arr = Object.values(map).sort((a,b) => b.score - a.score);
//     setScores(arr);
//   }

//   return (
//     <div className="space-y-6">
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         <div className="lg:col-span-2 space-y-4">
//           <div className="card">
//             <h3 className="text-xl font-semibold">Competitor Comparison Dashboard</h3>
//             <p className="small-muted mt-2">Overview of competitor activity, scores, and trends.</p>
//           </div>

//           <BarRace scores={scores} />
//           <CompetitorTrend updates={updates} days={14} />
//         </div>

//         <div className="space-y-4">
//           <ScoreRadar scores={scores} />
//           <InsightsAISummary updates={updates} />
//         </div>
//       </div>

//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         <div className="lg:col-span-2">
//           <Heatmap updates={updates} />
//         </div>

//         <div>
//           <div className="card">
//             <h4 className="font-semibold mb-3">Quick Leaders</h4>
//             {scores.length === 0 && <div className="small-muted">No data</div>}
//             <div className="space-y-2">
//               {scores.slice(0,6).map((s, i) => (
//                 <div key={s.name} className="flex items-center justify-between p-2 rounded hover:bg-slate-50">
//                   <div>
//                     <div className="font-medium">{i+1}. {s.name}</div>
//                     <div className="small-muted text-sm">{s.count} updates • score {s.score}</div>
//                   </div>
//                   <div className="font-semibold text-slate-700">{s.score}</div>
//                 </div>
//               ))}
//             </div>
//           </div>

//         <div className="card mt-4">
//             <h4 className="font-semibold mb-2">Actions</h4>
//             <div className="flex flex-col gap-2">
//             <button className="btn" onClick={() => exportCSV(scores)}>
//             Export CSV
//             </button>
//             <button className="btn bg-slate-200 text-slate-800" onClick={() => exportPDF(scores)}>
//             Download Report (PDF)
//             </button>
//         </div>
//         </div>
//         </div>
//       </div>
//     </div>
//   );
// }

