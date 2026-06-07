import React, { useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Game from "./pages/Game";
import Learn from "./pages/Learn";

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("asl_user");
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (userData, token) => {
    localStorage.setItem("asl_user", JSON.stringify(userData));
    localStorage.setItem("asl_token", token);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("asl_user");
    localStorage.removeItem("asl_token");
    setUser(null);
  };

  return (
    <Routes>
      <Route path="/" element={<Home user={user} onLogout={handleLogout} />} />
      <Route
        path="/login"
        element={user ? <Navigate to="/game" replace /> : <Login onLogin={handleLogin} />}
      />
      <Route
        path="/game"
        element={user ? <Game user={user} onLogout={handleLogout} /> : <Navigate to="/login" replace />}
      />
      <Route path="/learn" element={<Learn />} />
    </Routes>
  );
}

export default App;