import React, { useMemo, useEffect, useRef } from "react";
import WordCloudLib from "wordcloud";

// Build word frequencies from updates' title + summary
function buildWords(updates = [], maxWords = 80) {
  const freq = {};
  const stop = new Set([
    "the","a","and","to","of","in","for","on","with","is","are","that",
    "this","from","by","as","at","be","was","it","will"
  ]);

  updates.forEach((u) => {
    const text = `${u.title || ""} ${u.summary || ""}`
      .toLowerCase()
      .replace(/[^\w\s]/g, " ");

    text.split(/\s+/).forEach((w) => {
      if (!w || w.length < 3) return;
      if (stop.has(w)) return;
      freq[w] = (freq[w] || 0) + 1;
    });
  });

  const words = Object.entries(freq).map(([text, value]) => ({
    text,
    value,
  }));

  words.sort((a, b) => b.value - a.value);

  return words.slice(0, maxWords);
}

export default function WordCloud({ updates = [] }) {
  const canvasRef = useRef();
  const containerRef = useRef();

  const words = useMemo(() => buildWords(updates), [updates]);

  useEffect(() => {
    if (!canvasRef.current || words.length === 0) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;

    // Responsive support
    const render = () => {
      const width = container.offsetWidth;
      const height = container.offsetHeight;
      canvas.width = width;
      canvas.height = height;

      // Convert to format required: [text, weight]
      const wordList = words.map((w) => [w.text, w.value]);

      WordCloudLib(canvas, {
        list: wordList,
        gridSize: Math.round(10 * (width / 600)),
        weightFactor: (size) => size * (width / 900 + 0.8),
        rotationSteps: 2,
        backgroundColor: "transparent",
        color: () => `hsl(${Math.random() * 360}, 70%, 40%)`,
      });
    };

    render();
    window.addEventListener("resize", render);
    return () => window.removeEventListener("resize", render);
  }, [words]);

  if (!words.length)
    return <div className="card small-muted">No word cloud data yet.</div>;

  return (
    <div className="card">
      <h4 className="font-semibold mb-3">Trending Topics</h4>

      <div ref={containerRef} style={{ height: 300, width: "100%" }}>
        <canvas ref={canvasRef} style={{ width: "100%", height: "100%" }} />
      </div>
    </div>
  );
}
