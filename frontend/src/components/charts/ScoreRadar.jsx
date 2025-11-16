import React, { useMemo } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

/**
 * Expects prop `scores` = [{ name, high, medium, low, score }, ...]
 * We'll show normalized values for High/Medium/Low counts to compare.
 */
export default function ScoreRadar({ scores = [] }) {
  const data = useMemo(() => {
    // show top 5 competitors for radar
    const top = scores.slice(0, 5);
    return top.map(c => ({
      name: c.name.length > 12 ? c.name.slice(0, 12) + '…' : c.name,
      High: c.high,
      Medium: c.medium,
      Low: c.low
    }));
  }, [scores]);

  if (!data.length) return <div className="card small-muted">No data for radar</div>;

  return (
    <div className="card">
      <h4 className="font-semibold mb-3">Competitor Breakdown (High/Medium/Low)</h4>
      <div style={{ width: '100%', height: 320 }}>
        <ResponsiveContainer>
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
            <PolarGrid />
            <PolarAngleAxis dataKey="name" />
            <PolarRadiusAxis />
            <Radar name="High" dataKey="High" stroke="#ef4444" fill="#ef4444" fillOpacity={0.3} />
            <Radar name="Medium" dataKey="Medium" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.25} />
            <Radar name="Low" dataKey="Low" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
