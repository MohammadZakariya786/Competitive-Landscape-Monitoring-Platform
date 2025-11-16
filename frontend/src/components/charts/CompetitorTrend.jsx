import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

/**
 * Builds a multi-line series: each competitor => series of daily counts for last N days.
 * Props:
 *  - updates: array of updates
 *  - days: number (default 14)
 */
function getLastNDays(days = 14) {
  const arr = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    arr.push(d.toISOString().slice(0, 10));
  }
  return arr;
}

function groupByCompetitorDaily(updates = [], days = 14) {
  const keys = getLastNDays(days);
  const map = {};
  // init
  updates.forEach(u => {
    const comp = u.competitor?.name || (u.raw?.site?.url || 'Unknown');
    if (!map[comp]) map[comp] = {};
    const day = new Date(u.detectedAt).toISOString().slice(0, 10);
    if (!map[comp][day]) map[comp][day] = 0;
    map[comp][day]++;
  });
  // convert to array of points
  const series = [];
  for (const comp of Object.keys(map)) {
    const points = { name: comp };
    keys.forEach(k => points[k] = map[comp][k] || 0);
    series.push(points);
  }
  return { keys, series };
}

export default function CompetitorTrend({ updates = [], days = 14 }) {
  const { keys, series } = useMemo(() => groupByCompetitorDaily(updates, days), [updates, days]);

  if (!series.length) return <div className="card small-muted">No trend data</div>;

  // build a merged dataset for Recharts: each object has date + competitor counts
  const merged = keys.map(k => {
    const obj = { date: new Date(k).toLocaleDateString() };
    series.forEach(s => { obj[s.name] = s[k] || 0; });
    return obj;
  });

  // choose up to 4 competitors to plot
  const compsToPlot = series.slice(0, 4).map(s => s.name);
  const colors = ['#6366f1', '#ef4444', '#f59e0b', '#10b981'];

  return (
    <div className="card">
      <h4 className="font-semibold mb-3">Competitor Trends (last {days} days)</h4>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <LineChart data={merged} margin={{ left: 0, right: 20 }}>
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            {compsToPlot.map((c, i) => (
              <Line key={c} type="monotone" dataKey={c} stroke={colors[i % colors.length]} strokeWidth={2} dot={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
