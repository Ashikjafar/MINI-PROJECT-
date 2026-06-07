import React, { useEffect, useRef, useState, useCallback } from "react";

/* ─────────────────────────────────────────────
   ASL Alphabet classifier from MediaPipe hand
   landmarks (21 3-D points, indices 0-20).
───────────────────────────────────────────── */

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
function extended(tip, pip) { return tip.y < pip.y - 0.02; }
function curled(tip, pip)   { return tip.y > pip.y + 0.01; }
function near(a, b, thr = 0.07) { return dist(a, b) < thr; }

function classifyASL(lm) {
  if (!lm || lm.length < 21) return null;

  const thumbTip = lm[4], thumbIp = lm[3], thumbMcp = lm[2];
  const indexTip = lm[8], indexPip = lm[6], indexMcp = lm[5];
  const middleTip = lm[12], middlePip = lm[10], middleMcp = lm[9];
  const ringTip = lm[16], ringPip = lm[14];
  const pinkyTip = lm[20], pinkyPip = lm[18];
  const wrist = lm[0];

  const indexExt  = extended(indexTip, indexPip);
  const middleExt = extended(middleTip, middlePip);
  const ringExt   = extended(ringTip, ringPip);
  const pinkyExt  = extended(pinkyTip, pinkyPip);
  const thumbExt  = thumbTip.x < thumbIp.x;

  const indexCurl  = curled(indexTip, indexPip);
  const middleCurl = curled(middleTip, middlePip);
  const ringCurl   = curled(ringTip, ringPip);
  const pinkyCurl  = curled(pinkyTip, pinkyPip);

  if (near(thumbTip, indexTip, 0.08) &&
      near(indexTip, middleTip, 0.12) &&
      near(middleTip, ringTip, 0.12)) return "O";

  if (near(thumbTip, indexTip, 0.06) && middleExt && ringExt && pinkyExt) return "F";

  if (indexExt && middleCurl && ringCurl && pinkyCurl && near(thumbTip, middleTip, 0.1)) return "D";

  if (indexExt && middleExt && ringExt && pinkyExt && !thumbExt) return "B";

  if (indexExt && middleExt && ringExt && !pinkyExt) return "W";

  if (!indexExt && !middleExt && !ringExt && pinkyExt && thumbExt) return "Y";

  if (!indexExt && !middleExt && !ringExt && pinkyExt && !thumbExt) return "I";

  if (indexExt && !middleExt && !ringExt && !pinkyExt && thumbExt) return "L";

  if (indexExt && !middleExt && !ringExt && !pinkyExt && !thumbExt) {
    const sideways = Math.abs(indexTip.x - indexMcp.x) > Math.abs(indexTip.y - indexMcp.y);
    return sideways ? "G" : "Z";
  }

  if (indexExt && middleExt && !ringExt && !pinkyExt) {
    const sideways = Math.abs(indexTip.x - indexMcp.x) > 0.04;
    if (sideways) return "H";
    const together = Math.abs(indexTip.x - middleTip.x) < 0.05;
    if (together) return "U";
    const crossed = Math.abs(indexTip.x - middleTip.x) < 0.04 && indexTip.x !== middleTip.x;
    if (crossed) return "R";
    if (near(thumbTip, middlePip, 0.1)) return "K";
    if (middleTip.y > middleMcp.y) return "P";
    return "V";
  }

  if (indexCurl && middleCurl && ringCurl && pinkyCurl) {
    if (thumbTip.y > indexTip.y && thumbTip.y > middleTip.y) return "E";
    if (near(thumbTip, indexPip, 0.08)) return "T";
    if (thumbTip.y > indexTip.y) return "M";
    if (thumbTip.y > middleTip.y) return "N";
    if (thumbTip.x > indexTip.x) return "S";
    return "A";
  }

  if (!indexExt && !middleExt && !ringExt && !pinkyExt) {
    const d = dist(thumbTip, indexTip);
    if (d > 0.08 && d < 0.25) return "C";
    const pointDown = indexTip.y > wrist.y;
    if (pointDown && near(thumbTip, indexTip, 0.15)) return "Q";
    const bent = indexTip.y > indexPip.y && indexTip.y < indexMcp.y;
    if (bent) return "X";
  }

  return null;
}

/* ─────────────────────────────────────────────
   Draw all on-canvas feedback overlays
───────────────────────────────────────────── */
function drawOverlays(ctx, w, h, phase, sign, handVisible, frameCount) {
  // ── 1. Top status bar ──────────────────────────────────────────
  const BAR_H = 44;
  let barColor, barText, barIcon;

  if (phase === "loading") {
    barColor = "rgba(99,102,241,0.92)";
    barIcon  = "⏳";
    barText  = "Loading hand-tracking model…";
  } else if (phase === "permission") {
    barColor = "rgba(234,179,8,0.92)";
    barIcon  = "🔐";
    barText  = "Requesting camera permission…";
  } else if (!handVisible) {
    barColor = "rgba(100,116,139,0.88)";
    barIcon  = "✋";
    barText  = "No hand detected — hold your hand up to the camera";
  } else if (sign) {
    barColor = "rgba(34,197,94,0.92)";
    barIcon  = "✅";
    barText  = `Sign recognised! Showing: ${sign}`;
  } else {
    barColor = "rgba(59,130,246,0.88)";
    barIcon  = "👁";
    barText  = "Hand detected — keep forming a clear letter";
  }

  // bar background
  ctx.fillStyle = barColor;
  ctx.beginPath();
  ctx.roundRect(8, 8, w - 16, BAR_H, 8);
  ctx.fill();

  // bar text
  ctx.font = "bold 16px 'Space Grotesk', system-ui, sans-serif";
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.fillText(`${barIcon}  ${barText}`, 20, 8 + BAR_H / 2);

  // ── 2. Big detected letter card (bottom-left) ──────────────────
  if (sign && handVisible) {
    const CARD_W = 110, CARD_H = 120;
    const cx = 12, cy = h - CARD_H - 12;

    // card shadow
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur  = 12;
    ctx.fillStyle   = "rgba(17,24,39,0.92)";
    ctx.beginPath();
    ctx.roundRect(cx, cy, CARD_W, CARD_H, 10);
    ctx.fill();
    ctx.shadowBlur = 0;

    // accent border
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth   = 2;
    ctx.beginPath();
    ctx.roundRect(cx, cy, CARD_W, CARD_H, 10);
    ctx.stroke();

    // label text
    ctx.font      = "12px 'Space Grotesk', system-ui, sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("DETECTED", cx + CARD_W / 2, cy + 10);

    // big letter
    ctx.font      = "bold 68px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#6366f1";
    ctx.textBaseline = "middle";
    ctx.fillText(sign, cx + CARD_W / 2, cy + CARD_H / 2 + 8);

    ctx.textAlign    = "left";
    ctx.textBaseline = "alphabetic";
  }

  // ── 3. Confidence pulse ring (bottom-right corner) ─────────────
  if (handVisible) {
    const pulse = 0.5 + 0.5 * Math.sin(frameCount * 0.15);
    const rx = w - 52, ry = h - 52, rr = 18 + pulse * 6;

    ctx.beginPath();
    ctx.arc(rx, ry, rr, 0, Math.PI * 2);
    ctx.fillStyle = sign
      ? `rgba(34,197,94,${0.15 + pulse * 0.2})`
      : `rgba(59,130,246,${0.12 + pulse * 0.15})`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(rx, ry, 18, 0, Math.PI * 2);
    ctx.fillStyle = sign ? "#22c55e" : "#3b82f6";
    ctx.fill();

    ctx.font      = "bold 14px monospace";
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(sign ? "✓" : "?", rx, ry);
    ctx.textAlign    = "left";
    ctx.textBaseline = "alphabetic";
  }

  // ── 4. "LIVE" badge (top-right) ────────────────────────────────
  if (phase === "running") {
    const pulse = Math.sin(frameCount * 0.1) > 0;
    const lx = w - 72, ly = 18, lw = 56, lh = 24;
    ctx.fillStyle = pulse ? "rgba(239,68,68,0.9)" : "rgba(180,40,40,0.9)";
    ctx.beginPath();
    ctx.roundRect(lx, ly, lw, lh, 5);
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.font = "bold 12px 'Space Grotesk', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("● LIVE", lx + lw / 2, ly + lh / 2);
    ctx.textAlign    = "left";
    ctx.textBaseline = "alphabetic";
  }
}

/* ─────────────────────────────────────────────
   Component – browser camera + MediaPipe
───────────────────────────────────────────── */
function WebcamFeed({ onDetection, continuous = false }) {
  const videoRef   = useRef(null);
  const canvasRef  = useRef(null);
  const lastSign   = useRef(null);
  const handsRef   = useRef(null);
  const cameraRef  = useRef(null);
  const frameCount = useRef(0);

  const [isCameraOn, setIsCameraOn] = useState(false);
  const [loading,    setLoading]    = useState(false);
  // phase: "off" | "loading" | "permission" | "running"
  const [phase,      setPhase]      = useState("off");
  const [handVisible, setHandVisible] = useState(false);
  const [lastDetected, setLastDetected] = useState(null);

  const onDetRef = useRef(onDetection);
  const contRef  = useRef(continuous);
  useEffect(() => { onDetRef.current = onDetection; }, [onDetection]);
  useEffect(() => { contRef.current  = continuous;  }, [continuous]);

  /* ── stop / cleanup ────────────────────────────────────── */
  const stopCamera = useCallback(() => {
    if (cameraRef.current) {
      try { cameraRef.current.stop(); } catch (_) {}
      cameraRef.current = null;
    }
    if (handsRef.current) {
      try { handsRef.current.close(); } catch (_) {}
      handsRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setPhase("off");
    setHandVisible(false);
    setLastDetected(null);
  }, []);

  /* ── lazy CDN loader ────────────────────────────────────── */
  const loadScript = (src) => new Promise((res, rej) => {
    if (document.querySelector(`script[src="${src}"]`)) { res(); return; }
    const s = document.createElement("script");
    s.src = src; s.crossOrigin = "anonymous";
    s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });

  /* ── start ──────────────────────────────────────────────── */
  const startCamera = useCallback(async () => {
    setLoading(true);
    setPhase("loading");

    try {
      await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js");
      await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js");
      await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js");

      setPhase("permission");

      const hands = new window.Hands({
        locateFile: (f) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}`,
      });
      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.5,
      });

      hands.onResults((results) => {
        frameCount.current += 1;
        const canvas = canvasRef.current;
        const video  = videoRef.current;
        if (!canvas || !video) return;

        const ctx = canvas.getContext("2d");
        const w   = video.videoWidth  || 640;
        const h   = video.videoHeight || 480;
        canvas.width  = w;
        canvas.height = h;

        /* mirror the raw video */
        ctx.save();
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(results.image, 0, 0, w, h);
        ctx.restore();

        let sign = null;

        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
          const lm         = results.multiHandLandmarks[0];
          const mirroredLm = lm.map(p => ({ ...p, x: 1 - p.x }));

          /* skeleton */
          if (window.drawConnectors && window.HAND_CONNECTIONS) {
            window.drawConnectors(ctx, mirroredLm, window.HAND_CONNECTIONS,
              { color: "#6366f1", lineWidth: 2 });
            window.drawLandmarks(ctx, mirroredLm,
              { color: "#22c55e", radius: 3, lineWidth: 1 });
          }

          sign = classifyASL(lm);
          setHandVisible(true);
          setLastDetected(sign);

          /* bubble detection upward */
          const conf = sign ? 0.85 : 0;
          if (contRef.current) {
            onDetRef.current && onDetRef.current({ sign, confidence: conf });
          } else if (sign && sign !== lastSign.current) {
            lastSign.current = sign;
            onDetRef.current && onDetRef.current({ sign, confidence: conf });
          }
        } else {
          setHandVisible(false);
          setLastDetected(null);
          if (contRef.current) {
            onDetRef.current && onDetRef.current({ sign: null, confidence: 0 });
          }
        }

        /* ── all response overlays drawn here ── */
        drawOverlays(ctx, w, h, "running", sign, 
          !!(results.multiHandLandmarks && results.multiHandLandmarks.length > 0),
          frameCount.current);
      });

      handsRef.current = hands;

      const camera = new window.Camera(videoRef.current, {
        onFrame: async () => {
          if (handsRef.current) {
            await handsRef.current.send({ image: videoRef.current });
          }
        },
        width: 640,
        height: 480,
      });

      await camera.start();
      cameraRef.current = camera;
      setPhase("running");
    } catch (err) {
      console.error(err);
      setPhase("off");
      setIsCameraOn(false);
    } finally {
      setLoading(false);
    }
  }, []);

  /* ── toggle ─────────────────────────────────────────────── */
  const toggleCamera = useCallback(() => {
    if (isCameraOn) {
      stopCamera();
      setIsCameraOn(false);
    } else {
      setIsCameraOn(true);
      startCamera();
    }
  }, [isCameraOn, startCamera, stopCamera]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  /* ── loading / permission overlay drawn on a separate pass ─ */
  useEffect(() => {
    if (phase !== "loading" && phase !== "permission") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width  = 640;
    canvas.height = 480;
    const ctx = canvas.getContext("2d");

    /* dark background */
    ctx.fillStyle = "#111827";
    ctx.fillRect(0, 0, 640, 480);

    /* spinner placeholder */
    ctx.font      = "64px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(phase === "loading" ? "⏳" : "🔐", 320, 220);

    ctx.font      = "bold 20px 'Space Grotesk', system-ui, sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(
      phase === "loading" ? "Loading hand-tracking model…" : "Requesting camera permission…",
      320, 290
    );
    ctx.textAlign    = "left";
    ctx.textBaseline = "alphabetic";

    /* animate the status bar via drawOverlays */
    drawOverlays(ctx, 640, 480, phase, null, false, 0);
  }, [phase]);

  /* ─────────────── RENDER ─────────────────────────────────── */
  return (
    <div className="card webcam-card">

      {/* ── header row ────────────────────────────────────── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
        <p className="label" style={{ margin: 0 }}>Live Feed</p>
        <button
          onClick={toggleCamera}
          disabled={loading}
          style={{
            padding: "8px 16px",
            background: loading ? "#555" : isCameraOn ? "#ff4d4f" : "#4caf50",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: "bold",
          }}
        >
          {loading ? "Loading…" : isCameraOn ? "Turn Camera OFF" : "Turn Camera ON"}
        </button>
      </div>

      {/* ── video + canvas ────────────────────────────────── */}
      <div style={{ position: "relative", width: "100%", borderRadius: "8px", overflow: "hidden", background: "#111827" }}>
        <video ref={videoRef} style={{ display: "none" }} playsInline muted />

        {/* Canvas: visible when camera on OR loading (shows loading overlays) */}
        <canvas
          ref={canvasRef}
          style={{
            display: (isCameraOn || phase === "loading" || phase === "permission") ? "block" : "none",
            width: "100%",
            borderRadius: "8px",
          }}
        />

        {/* Camera-off placeholder */}
        {!isCameraOn && phase === "off" && (
          <div style={{
            width: "100%", height: "360px",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#888", flexDirection: "column", gap: "12px",
          }}>
            <span style={{ fontSize: "3rem" }}>📷</span>
            <span style={{ fontSize: "0.95rem" }}>Camera is currently OFF</span>
            <span style={{ fontSize: "0.8rem", color: "#555" }}>Press "Turn Camera ON" to begin</span>
          </div>
        )}
      </div>

      {/* ── React-side response strip (below canvas) ──────── */}
      {isCameraOn && phase === "running" && (
        <div style={{
          marginTop: "10px",
          display: "flex",
          gap: "10px",
          alignItems: "stretch",
        }}>

          {/* Hand status pill */}
          <div style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: "8px",
            background: handVisible ? "rgba(34,197,94,0.12)" : "rgba(100,116,139,0.12)",
            border: `1px solid ${handVisible ? "#22c55e" : "#475569"}`,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}>
            <span style={{ fontSize: "1.3rem" }}>{handVisible ? "✋" : "🙈"}</span>
            <div>
              <div style={{ fontSize: "0.72rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Hand Status
              </div>
              <div style={{ fontSize: "0.9rem", fontWeight: 600, color: handVisible ? "#22c55e" : "#94a3b8" }}>
                {handVisible ? "Hand Detected" : "No Hand in Frame"}
              </div>
            </div>
          </div>

          {/* Detected letter pill */}
          <div style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: "8px",
            background: lastDetected ? "rgba(99,102,241,0.15)" : "rgba(100,116,139,0.08)",
            border: `1px solid ${lastDetected ? "#6366f1" : "#334155"}`,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}>
            <span style={{
              fontSize: "2rem",
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 700,
              color: lastDetected ? "#6366f1" : "#475569",
              minWidth: "36px",
              textAlign: "center",
            }}>
              {lastDetected || "–"}
            </span>
            <div>
              <div style={{ fontSize: "0.72rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Detected Letter
              </div>
              <div style={{ fontSize: "0.9rem", fontWeight: 600, color: lastDetected ? "#e2e8f0" : "#475569" }}>
                {lastDetected ? `Letter "${lastDetected}" recognised` : "Waiting for sign…"}
              </div>
            </div>
          </div>

          {/* Confidence pill */}
          <div style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: "8px",
            background: "rgba(17,24,39,0.6)",
            border: "1px solid #1f2937",
          }}>
            <div style={{ fontSize: "0.72rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px" }}>
              Confidence
            </div>
            <div style={{ height: "8px", background: "#0a0e1a", borderRadius: "99px", overflow: "hidden" }}>
              <div style={{
                height: "100%",
                width: lastDetected ? "85%" : handVisible ? "40%" : "0%",
                background: lastDetected ? "#22c55e" : "#3b82f6",
                borderRadius: "99px",
                transition: "width 0.4s ease, background 0.3s ease",
              }} />
            </div>
            <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "4px" }}>
              {lastDetected ? "85% — High" : handVisible ? "40% — Forming…" : "0%"}
            </div>
          </div>

        </div>
      )}

      {/* ── phase messages below canvas ───────────────────── */}
      {phase === "loading" && (
        <p style={{ marginTop: "8px", color: "#6366f1", fontSize: "0.85rem", textAlign: "center", fontWeight: 600 }}>
          ⏳ Loading MediaPipe hand-tracking model from CDN…
        </p>
      )}
      {phase === "permission" && (
        <p style={{ marginTop: "8px", color: "#eab308", fontSize: "0.85rem", textAlign: "center", fontWeight: 600 }}>
          🔐 Please allow camera access when prompted by your browser
        </p>
      )}
    </div>
  );
}

export default WebcamFeed;
