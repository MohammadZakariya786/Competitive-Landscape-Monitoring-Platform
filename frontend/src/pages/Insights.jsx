import React, { useEffect, useState } from "react";
import { fetchRecentUpdates } from "../api/insightsAPI";
import WordCloud from "../components/WordCloud";
import TrendChart from "../components/TrendChart";
import { motion } from "framer-motion";

// 🔥 Improved professional summary generator
function generateSummary(updates = []) {
  if (!updates.length) return "No recent updates found in the last scan cycle.";

  const high = updates
    .filter(u => u.impact === "high")
    .slice(0, 4)
    .map(u => u.title);

  const first = high.length
    ? `Several high-impact competitor actions were detected, including: ${high.join(", ")}.`
    : "No major high-impact competitor actions were detected.";

  const headlines = updates.slice(0, 4).map(u => u.title);
  const second = `Recent activity also includes: ${headlines.join(", ")}.`;

  const counts = { high: 0, medium: 0, low: 0 };
  updates.forEach(u => counts[u.impact]++);

  const third = `Overall activity distribution: ${counts.high} high-impact, ${counts.medium} medium-impact, and ${counts.low} low-impact updates.`;

  return `${first} ${second} ${third}`;
}

export default function Insights() {
  const [updates, setUpdates] = useState([]);
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const res = await fetchRecentUpdates();

    if (res.success) {
      const ups = res.data.updates || [];
      setUpdates(ups);
      setSummary(generateSummary(ups));
    }
    setLoading(false);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">

      {/* LEFT SIDE */}
      <div className="lg:col-span-2 space-y-4">

        {/* AI SUMMARY CARD */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card border border-slate-200 rounded-xl"
        >
          <h3 className="text-xl font-semibold">
            Automated Intelligence Summary
          </h3>

          <p className="mt-2 small-muted leading-relaxed">
            {loading ? "Generating insights..." : summary}
          </p>

          <div className="mt-4 text-sm small-muted space-y-1">
            <div>• Auto-generated using trend patterns from recent competitor updates.</div>
            <div>• Helps quickly identify risks, opportunities, and high-impact movements.</div>
          </div>
        </motion.div>

        {/* WORD CLOUD */}
        <WordCloud updates={updates} />
      </div>

      {/* RIGHT SIDE */}
      <div className="space-y-4">

        {/* TRENDS WIDGET */}
        <TrendChart updates={updates} days={7} />

        {/* QUICK METRICS */}
        <div className="card border border-slate-200 rounded-xl">
          <h4 className="font-semibold mb-2">Quick Metrics</h4>

          <div className="grid grid-cols-3 gap-3 text-center">

            <div className="p-4 bg-slate-50 rounded-xl">
              <div className="text-2xl font-bold">{updates.length}</div>
              <div className="small-muted text-sm">Recent</div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl">
              <div className="text-2xl font-bold">
                {updates.filter(u => u.impact === "high").length}
              </div>
              <div className="small-muted text-sm">High Impact</div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl">
              <div className="text-2xl font-bold">{updates.length}</div>
              <div className="small-muted text-sm">Total Scanned</div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
