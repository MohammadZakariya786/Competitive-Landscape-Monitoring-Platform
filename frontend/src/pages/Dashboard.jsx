import React, { useEffect, useState } from "react";
import { listRecentUpdates, listUpdatesByImpact } from "../api/updateAPI";
import UpdateCard from "../components/UpdateCard";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export default function Dashboard() {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("recent"); // NEW TABS

  useEffect(() => {
    fetchUpdates();
    const interval = setInterval(fetchUpdates, 10 * 60 * 1000);//10 minutes
    return () => clearInterval(interval);
  }, [tab]);

  async function fetchUpdates() {
    setLoading(true);

    let res;

    if (tab === "recent") {
      res = await listRecentUpdates();
    } else {
      res = await listUpdatesByImpact(tab);
    }

    if (res.success) {
      // Add animation key for new items
      const fresh = res.data.updates.map((u) => ({ ...u, animate: true }));

      setUpdates(fresh);

      // Remove animation after 1 second
      setTimeout(() => {
        setUpdates((prev) => prev.map((u) => ({ ...u, animate: false })));
      }, 800);
    }

    setLoading(false);
  }

  // ------------------ CHART DATA ------------------
  const labels = [];
  const counts = [];
  if (updates.length) {
    const map = {};
    updates.forEach((u) => {
      const t = new Date(u.detectedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      map[t] = (map[t] || 0) + 1;
    });
    Object.entries(map).forEach(([k, v]) => labels.push(k) && counts.push(v));
  }

  // ------------------ IMPACT COLORS ------------------
  const impactColors = {
    high: "bg-red-100 text-red-600 border-red-200",
    medium: "bg-yellow-100 text-yellow-700 border-yellow-200",
    low: "bg-green-100 text-green-700 border-green-200",
  };

  // ------------------ SKELETON LOADER ------------------
  const Skeleton = () => (
    <div className="p-4 rounded-xl bg-white border animate-pulse">
      <div className="h-4 w-1/3 bg-slate-200 rounded mb-3"></div>
      <div className="h-3 w-2/3 bg-slate-200 rounded mb-2"></div>
      <div className="h-3 w-1/2 bg-slate-200 rounded"></div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

      {/* LEFT SECTION */}
      <div className="lg:col-span-2 space-y-6">

        {/* TABS */}
        <div className="flex gap-3 mb-1">
          {["recent", "high", "medium", "low"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all
                ${tab === t
                  ? "bg-sky-600 text-white shadow"
                  : "bg-white hover:bg-sky-50 border-slate-200 text-slate-600"
                }
              `}
            >
              {t === "recent" ? "Recent" : t.toUpperCase()}
            </button>
          ))}
        </div>

        {/* HEADER */}
        <div className="p-6 rounded-2xl bg-white/70 backdrop-blur shadow-md border border-slate-200">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold text-slate-800">
              {tab === "recent" ? "Recent Updates" : `${tab.toUpperCase()} Impact Updates`}
            </h3>
            <div className="text-sm text-slate-500">
              {loading ? "Loading..." : `${updates.length} updates`}
            </div>
          </div>
        </div>

        {/* Updates Feed */}
        <div className="space-y-4">
          {/* Skeleton loader */}
          {loading &&
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} />)
          }

          {!loading && updates.length === 0 && (
            <div className="p-6 text-center bg-slate-100 text-slate-500 rounded-xl">
              No updates found.
            </div>
          )}

          {!loading &&
            updates.map((u) => (
              <div
                key={u._id}
                className={`transition-all duration-500 
                  ${u.animate ? "opacity-0 translate-y-3 animate-slide-up" : ""}
                `}
              >
                <div className="flex items-center gap-3 mb-2">
                  {/* IMPACT BADGE */}
                  <span
                    className={`px-3 py-1 text-xs border rounded-full ${impactColors[u.impact]}`}
                  >
                    {u.impact.toUpperCase()}
                  </span>

                  {/* TYPE BADGE */}
                  {u.type && (
                    <span className="px-3 py-1 text-xs bg-blue-100 text-blue-700 border border-blue-200 rounded-full">
                      {u.type}
                    </span>
                  )}
                </div>

                <UpdateCard update={u} />
              </div>
            ))}
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="space-y-6">

        {/* Chart */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-md">
          <h4 className="text-lg font-semibold mb-3 text-slate-700">Activity Chart</h4>

          {labels.length ? (
            <Line
              data={{
                labels,
                datasets: [
                  {
                    label: "Updates",
                    data: counts,
                    borderWidth: 3,
                    tension: 0.4,
                    borderColor: "#0284c7",
                    pointRadius: 3,
                  },
                ],
              }}
            />
          ) : (
            <div className="text-sm text-slate-500">No chart data</div>
          )}
        </div>

        {/* Insights */}
        <div className="p-6 rounded-2xl bg-linear-to-br from-sky-50 to-white border border-slate-200 shadow">
          <h4 className="font-semibold mb-3 text-slate-800">Insights</h4>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>• High-impact updates shown separately via tabs.</li>
            <li>• Dashboard auto-refresh every 30 seconds.</li>
            <li>• Backend cron scans competitors every 10 minutes.</li>
            <li>• New updates have arrival animation.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
