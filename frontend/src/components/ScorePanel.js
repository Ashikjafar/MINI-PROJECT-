import React from "react";

function ScorePanel({ stats }) {
  const { score = 0, streak = 0, xp = 0, level = 1 } = stats;
  const xpInLevel = xp % 100;

  return (
    <div className="card score-panel">
      <p className="label">Your Stats</p>
      <div className="stat-row"><span>Score</span><strong>{score}</strong></div>
      <div className="stat-row"><span>Streak</span><strong>{streak} 🔥</strong></div>
      <div className="stat-row"><span>Level</span><strong>{level}</strong></div>
      <div className="xp-bar-wrap">
        <span className="label">XP {xpInLevel}/100</span>
        <div className="xp-bar"><div className="xp-fill" style={{ width: `${xpInLevel}%` }} /></div>
      </div>
    </div>
  );
}

export default ScorePanel;