import React from "react";
import { Link } from "react-router-dom";
import { FaBell, FaChartLine, FaNewspaper, FaRobot } from "react-icons/fa";

export default function Home() {
  const sources = [
    {
      name: "Hindustan Times – Tech",
      site: "https://tech.hindustantimes.com/",
      rss: "https://tech.hindustantimes.com/rss/tech",
    },
    {
      name: "GSMARENA",
      site: "https://www.gsmarena.com/",
      rss: "https://www.gsmarena.com/rss-news-reviews.php3",
    },
    {
      name: "The Verge",
      site: "https://www.theverge.com/",
      rss: "https://www.theverge.com/rss/index.xml",
    },
    {
      name: "Wired",
      site: "https://www.wired.com/",
      rss: "https://www.wired.com/feed/rss",
    },
    {
      name: "TechCrunch",
      site: "https://techcrunch.com",
      rss: "https://techcrunch.com/feed/",
    }
  ];

  return (
    <div className="w-full py-10">
      {/* HERO SECTION */}
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          Monitor Competitor Activity in Real-Time
        </h1>
        <p className="text-lg text-slate-600 mb-6">
          Track website changes, tech updates, new product launches, market shifts, and more — all in one dashboard.
        </p>

        <Link
          to="/competitors"
          className="px-6 py-3 bg-sky-600 text-white rounded-xl shadow hover:bg-sky-700"
        >
          Get Started
        </Link>
      </div>

      {/* FEATURES */}
      <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mt-16">
        <div className="p-6 bg-white shadow rounded-xl text-center">
          <FaNewspaper size={40} className="mx-auto text-sky-600 mb-3" />
          <h3 className="font-bold text-xl mb-2">Live Updates</h3>
          <p className="text-slate-600 text-sm">
            System collects news and market updates from top competitors automatically.
          </p>
        </div>

        <div className="p-6 bg-white shadow rounded-xl text-center">
          <FaChartLine size={40} className="mx-auto text-sky-600 mb-3" />
          <h3 className="font-bold text-xl mb-2">Deep Insights</h3>
          <p className="text-slate-600 text-sm">
            Analyze impact, trends, activity score, and competitor strength.
          </p>
        </div>

        <div className="p-6 bg-white shadow rounded-xl text-center">
          <FaBell size={40} className="mx-auto text-sky-600 mb-3" />
          <h3 className="font-bold text-xl mb-2">Smart Alerts</h3>
          <p className="text-slate-600 text-sm">
            Receive alerts for high-impact competitor updates instantly.
          </p>
        </div>
      </div>

      {/* HOW IT WORKS SECTION */}
      <div className="max-w-4xl mx-auto mt-20">
        <h2 className="text-2xl font-bold mb-4 text-center">How It Works</h2>

        <div className="space-y-4">
          <div className="p-5 bg-white shadow rounded-xl flex items-start gap-4">
            <FaRobot size={28} className="text-sky-600 mt-1" />
            <p className="text-slate-700">
              Our system scans and fetches competitor updates (news, articles, releases) from multiple trusted sources.
            </p>
          </div>

          <div className="p-5 bg-white shadow rounded-xl flex items-start gap-4">
            <FaRobot size={28} className="text-sky-600 mt-1" />
            <p className="text-slate-700">
              Data is categorized by impact, type (pricing, campaign, release), and competitor.
            </p>
          </div>

          <div className="p-5 bg-white shadow rounded-xl flex items-start gap-4">
            <FaRobot size={28} className="text-sky-600 mt-1" />
            <p className="text-slate-700">
              You view the updates inside the dashboard with filtering + pagination.
            </p>
          </div>
        </div>
      </div>

      {/* SAMPLE SOURCES */}
      <div className="max-w-4xl mx-auto mt-20">
        <h2 className="text-2xl font-bold mb-4 text-center">Sample Competitor Sources</h2>

        <div className="grid md:grid-cols-2 gap-5">
          {sources.map((src, i) => (
            <div key={i} className="p-5 bg-white shadow rounded-xl">
              <h3 className="font-semibold text-lg">{src.name}</h3>
              <p className="text-sm text-sky-700 break-all">{src.site}</p>
              <p className="text-sm text-slate-700 break-all mt-1">RSS: {src.rss}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="text-center mt-16">
        <Link
          to="/comparedashboard"
          className="px-6 py-3 bg-sky-600 text-white rounded-xl shadow hover:bg-sky-700"
        >
          Start Monitoring Now
        </Link>
      </div>
    </div>
  );
}
