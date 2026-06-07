import React from "react";
import { useNavigate } from "react-router-dom";

function Home({ user, onLogout }) {
  const navigate = useNavigate();

  return (
    <div className="center">
      <div className="hero">
        <h1 className="logo">ASL<span>.</span>Game</h1>
        <p className="tagline">Learn American Sign Language through real-time AI detection</p>
        {user ? (
          <>
            <p className="welcome">Welcome back, <strong>{user.username}</strong>!</p>
            <div className="btn-group">
              <button className="btn btn-primary" onClick={() => navigate("/game")}>▶ Play</button>
              <button className="btn btn-primary" onClick={() => navigate("/learn")}>📖 Learn</button>
              <button className="btn btn-ghost" onClick={onLogout}>Logout</button>
            </div>
          </>
        ) : (
          <div className="btn-group">
            <button className="btn btn-primary" onClick={() => navigate("/login")}>Get Started</button>
            <button className="btn btn-primary" onClick={() => navigate("/learn")}>📖 Learn</button>
            <button className="btn btn-ghost" onClick={() => navigate("/game")}>Play as Guest</button>
          </div>
        )}
        <div className="features">
          <div className="feature-card">🤖 YOLOv7 AI Detection</div>
          <div className="feature-card">🏆 Global Leaderboard</div>
          <div className="feature-card">⚡ Real-Time Scoring</div>
        </div>
      </div>
    </div>
  );
}

export default Home;