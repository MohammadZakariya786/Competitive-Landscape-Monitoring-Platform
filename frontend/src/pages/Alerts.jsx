import React, { useEffect, useState } from 'react';
import { fetchRecentUpdates } from '../api/insightsAPI';
import UpdateCard from '../components/UpdateCard';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [dismissed, setDismissed] = useState(() => {
    const s = localStorage.getItem('dismissedAlerts');
    return s ? JSON.parse(s) : [];
  });

  useEffect(() => { load(); }, []);

  async function load() {
    const res = await fetchRecentUpdates();
    if (res.success) {
      const list = (res.data.updates || []).filter(u => u.impact === 'high' && !dismissed.includes(u._id));
      setAlerts(list);
    }
  }

  function dismiss(id) {
    const next = [...dismissed, id];
    setDismissed(next);
    localStorage.setItem('dismissedAlerts', JSON.stringify(next));
    setAlerts(a => a.filter(x => x._id !== id));
  }

  return (
    <div>
      <h3 className="text-xl font-semibold mb-3">High-impact Alerts</h3>
      {alerts.length === 0 && <div className="card small-muted">No active high-impact alerts.</div>}
      <div className="space-y-3">
        {alerts.map(a => (
          <div key={a._id} className="card">
            <div className="flex justify-between">
              <div>
                <div className="font-semibold">{a.title}</div>
                <div className="small-muted">{a.competitor?.name} • {new Date(a.detectedAt).toLocaleString()}</div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <button onClick={() => dismiss(a._id)} className="btn bg-gray-400">Dismiss</button>
                <a href={a.url} target="_blank" rel="noreferrer" className="text-sm text-sky-600">View Source</a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
