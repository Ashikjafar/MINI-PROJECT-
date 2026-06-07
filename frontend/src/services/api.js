const BASE = process.env.REACT_APP_API_URL || "http://localhost:5000";

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("asl_token") || ""}`,
});

export const login = async (username, password) => {
  const res = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return res.json();
};

export const signup = async (username, password) => {
  const res = await fetch(`${BASE}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return res.json();
};

export const getTarget = async () => {
  const res = await fetch(`${BASE}/game/new`);
  return res.json();
};

export const getStats = async () => {
  const res = await fetch(`${BASE}/game/stats`);
  return res.json();
};

export const submitDetection = async (sign) => {
  const res = await fetch(`${BASE}/game/submit`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ sign }),
  });
  return res.json();
};

export const submitLeaderboardScore = async (score) => {
  const res = await fetch(`${BASE}/leaderboard/submit`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ score }),
  });
  return res.json();
};

export const getLeaderboard = async () => {
  const res = await fetch(`${BASE}/leaderboard/`);
  return res.json();
};