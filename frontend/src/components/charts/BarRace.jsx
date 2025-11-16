import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

/**
 * Simple bar chart that looks and behaves like a "bar race" static snapshot.
 * Accepts `scores` array [{name, score}, ...]
 */
export default function BarRace({ scores = [] }) {
  const data = useMemo(() => {
    return scores.slice(0, 8).map((s, i) => ({ name: s.name, score: s.score }));
  }, [scores]);

  if (!data.length) return <div className="card small-muted">No data for bar race</div>;

  const colors = ['#6366f1', '#06b6d4', '#ef4444', '#f59e0b', '#10b981', '#7c3aed', '#0284c7', '#f97316'];

  return (
    <div className="card">
      <h4 className="font-semibold mb-3">Top Competitors (Score)</h4>
      <div style={{ width: '100%', height: 320 }}>
        <ResponsiveContainer>
          <BarChart layout="vertical" data={data} margin={{ top: 8, right: 16, left: 16, bottom: 8 }}>
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" width={140} />
            <Tooltip />
            <Bar dataKey="score" animationDuration={800}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
