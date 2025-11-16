import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Dot,
} from "recharts";
import { motion } from "framer-motion";

export default function TrendChart({ updates = [], days = 7 }) {
  const now = Date.now();
  const dayMs = 86400000;

  // Build last N days data
  const data = Array.from({ length: days }).map((_, i) => {
    const dayStart = new Date(now - (days - i) * dayMs);
    const dayStr = dayStart.toISOString().slice(5, 10); // MM-DD

    const count = updates.filter(u => {
      if (!u.createdAt) return false;
      return new Date(u.createdAt).toDateString() === dayStart.toDateString();
    }).length;

    return {
      date: dayStr,
      value: count,
      level:
        count >= 5 ? "high" : count >= 2 ? "medium" : "low"
    };
  });

  // 👉 AI Insight
  const max = Math.max(...data.map(d => d.value));
  const trendInsight =
    max === 0
      ? "No activity detected in the last few days."
      : max >= 5
      ? "Multiple high-activity spikes detected. Competitors are very active."
      : max >= 2
      ? "Moderate competitor activity observed."
      : "Competitor activity is low and stable.";

  // Color coding
  const getColor = (level) =>
    level === "high"
      ? "#ef4444" // red
      : level === "medium"
      ? "#f97316" // orange
      : "#0ea5e9"; // blue

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card border border-slate-200 rounded-xl p-4"
    >
      <h4 className="font-semibold mb-3">Activity Trend (Last {days} Days)</h4>

      <div style={{ width: "100%", height: 260 }}>
        <ResponsiveContainer>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis allowDecimals={false} />

            <Tooltip
              formatter={(value) => [`${value} updates`, "Activity"]}
              labelFormatter={(label) => `Date: ${label}`}
              contentStyle={{ borderRadius: "10px", borderColor: "#ddd" }}
            />

            <Line
              type="monotone"
              dataKey="value"
              stroke="#0ea5e9"
              strokeWidth={3}
              dot={(props) => {
                const { cx, cy, payload } = props;
                return (
                  <g>
                    <Dot
                      cx={cx}
                      cy={cy}
                      r={6}
                      fill={getColor(payload.level)}
                    />
                    <text
                      x={cx}
                      y={cy - 10}
                      textAnchor="middle"
                      fontSize={12}
                      fill="#475569"
                    >
                      {payload.value}
                    </text>
                  </g>
                );
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* AI Insight */}
      <div className="mt-3 text-sm small-muted border-t pt-3">
        🔍 <span className="font-medium">Insight:</span> {trendInsight}
      </div>
    </motion.div>
  );
}
