import React from "react";

function GameBoard({ target, onSkip }) {
  return (
    <div className="card board">
      <p className="label">Show this sign:</p>
      <div className="sign-letter">{target || "…"}</div>
      <p className="hint">Hold your hand up to the camera</p>
      <button className="btn btn-ghost sm" onClick={onSkip}>Skip →</button>
    </div>
  );
}

export default GameBoard;