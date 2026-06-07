import React, { useEffect, useState } from "react";
import { getLeaderboard } from "../services/api";

function Leaderboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLeaderboard()
      .then(rows => setData(Array.isArray(rows) ? rows.slice(0, 10) : []))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="card leaderboard">
      <p className="label">🏆 Leaderboard</p>
      {loading && <p className="muted">Loading…</p>}
      {!loading && data.length === 0 && <p className="muted">No scores yet</p>}
      {data.map((entry, i) => (
        <div className="lb-row" key={entry.username}>
          <span className="lb-rank">#{i + 1}</span>
          <span className="lb-name">{entry.username}</span>
          <span className="lb-score">{entry.score}</span>
        </div>
      ))}
    </div>
  );
}

export default Leaderboard;