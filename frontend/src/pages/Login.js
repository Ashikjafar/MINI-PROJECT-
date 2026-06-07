import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, signup } from "../services/api";

function Login({ onLogin }) {
  const [tab, setTab] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const fn = tab === "login" ? login : signup;
      const res = await fn(username, password);
      if (res.error) {
        setError(res.error);
      } else {
        onLogin(res.user || { username }, res.token);
        navigate("/game");
      }
    } catch {
      setError("Network error — is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="center">
      <div className="auth-card">
        <h2>ASL Game</h2>
        <div className="tabs">
          <button type="button" className={tab === "login" ? "tab active" : "tab"} onClick={() => setTab("login")}>Login</button>
          <button type="button" className={tab === "signup" ? "tab active" : "tab"} onClick={() => setTab("signup")}>Sign Up</button>
        </div>
        <form onSubmit={handleSubmit}>
          <input
            className="input"
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary full-width" type="submit" disabled={loading}>
            {loading ? "…" : tab === "login" ? "Login" : "Create Account"}
          </button>
        </form>
        <button className="btn btn-ghost" onClick={() => navigate("/")}>← Back</button>
      </div>
    </div>
  );
}

export default Login;