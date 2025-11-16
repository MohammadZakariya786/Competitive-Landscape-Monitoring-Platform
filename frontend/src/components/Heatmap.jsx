import React from 'react';

/**
 * Heatmap expects prop `updates` = array of updates with detectedAt dates.
 * It builds a 7x24 grid (day of week x hour) and colors by count.
 */

function getGrid(updates = []) {
  // rows: dayOfWeek 0-6 (Sun-Sat) ; cols: hour 0-23
  const grid = Array.from({ length: 7 }, () => Array(24).fill(0));
  updates.forEach(u => {
    const d = new Date(u.detectedAt);
    if (isNaN(d)) return;
    const day = d.getDay();
    const hour = d.getHours();
    grid[day][hour] += 1;
  });
  return grid;
}

function colorForCount(count, max) {
  if (max === 0) return 'bg-slate-100';
  const ratio = count / max;
  if (ratio > 0.75) return 'bg-red-500';
  if (ratio > 0.5) return 'bg-orange-400';
  if (ratio > 0.2) return 'bg-yellow-300';
  if (ratio > 0) return 'bg-green-200';
  return 'bg-slate-100';
}

export default function Heatmap({ updates = [] }) {
  const grid = getGrid(updates);
  const max = Math.max(...grid.flat());

  const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  return (
    <div className="card">
      <h4 className="font-semibold mb-3">Activity Heatmap (Day × Hour)</h4>
      <div className="text-xs small-muted mb-2">Darker = more updates</div>
      <div className="overflow-auto">
        <div className="grid grid-cols-[48px_repeat(24,28px)] gap-1 items-start">
          <div></div>
          {Array.from({length:24}).map((_, h) => (
            <div key={h} className="text-xs text-center small-muted">{h}</div>
          ))}
          {grid.map((row, i) => (
            <React.Fragment key={i}>
              <div className="text-xs small-muted flex items-center justify-end pr-2">{days[i]}</div>
              {row.map((count, hr) => (
                <div
                  key={hr}
                  title={`${count} updates`}
                  className={`w-6 h-6 rounded-sm border ${colorForCount(count, max)} flex items-center justify-center text-[10px]`}
                >
                  {count > 0 ? count : ''}
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
