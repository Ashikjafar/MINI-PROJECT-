import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import GameBoard from "../components/GameBoard";
import ScorePanel from "../components/ScorePanel";
import WebcamFeed from "../components/WebcamFeed";
import Leaderboard from "../components/Leaderboard";
import { getTarget, getStats, submitDetection } from "../services/api";

function Game({ user, onLogout }) {
  const [target, setTarget] = useState("");
  const [stats, setStats] = useState({ score: 0, streak: 0, xp: 0, level: 1 });
  const [feedback, setFeedback] = useState(null); // "correct" | "wrong" | null
  const navigate = useNavigate();

  const fetchTarget = useCallback(async () => {
    const data = await getTarget();
    setTarget(data.target || "");
  }, []);

  useEffect(() => {
    fetchTarget();
    const interval = setInterval(async () => {
      const data = await getStats();
      setStats(data);
      if (data.target) setTarget(data.target);
    }, 2000);
    return () => clearInterval(interval);
  }, [fetchTarget]);

  // Called by WebcamFeed when it auto-detects a sign
  const handleDetection = async ({ sign, confidence }) => {
    if (!sign) return;
    const res = await submitDetection(sign);
    setStats({ score: res.score, streak: res.streak, xp: res.xp, level: res.level });
    setFeedback(res.correct ? "correct" : "wrong");
    if (res.next_target) setTarget(res.next_target);
    setTimeout(() => setFeedback(null), 1200);
  };

  const handleLogout = () => {
    onLogout();
    navigate("/");
  };

  return (
    <div className="game-page">
      <header className="game-header">
        <span className="logo-sm">ASL<span>.</span>Game</span>
        {user && <span className="user-badge">👤 {user.username}</span>}
        <button className="btn btn-ghost sm" onClick={handleLogout}>Logout</button>
      </header>

      {feedback && (
        <div className={`feedback-banner ${feedback}`}>
          {feedback === "correct" ? "✅ Correct! +10 pts" : "❌ Try again…"}
        </div>
      )}

      <div className="game-layout">
        <GameBoard target={target} onSkip={fetchTarget} />
        <WebcamFeed onDetection={handleDetection} />
        <ScorePanel stats={stats} />
        <Leaderboard />
      </div>
    </div>
  );
}

export default Game;