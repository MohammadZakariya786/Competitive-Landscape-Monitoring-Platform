import React from 'react';

export default function CompetitorCard({ comp, onDelete }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-lg font-semibold">{comp.name}</div>
          <div className="small-muted">{comp.website}</div>
          {comp.rss && <div className="small-muted">RSS: {comp.rss}</div>}
        </div>
        <div className="flex flex-col gap-2">
          <a href={comp.website} target="_blank" rel="noreferrer" className="text-xs small-muted underline">Open</a>
          <button onClick={() => onDelete(comp._id)} className="text-xs text-red-600">Delete</button>
        </div>
      </div>
    </div>
  );
}
