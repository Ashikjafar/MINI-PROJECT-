import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import WebcamFeed from "../components/WebcamFeed";

const signsData = [
  { letter: "A", image: "/images/sign_A.gif", desc: "Fist closed, thumb resting against the side of the index finger." },
  { letter: "B", image: "/images/sign_B.gif", desc: "Fingers extended upward and together, thumb tucked across the palm." },
  { letter: "C", image: "/images/sign_C.gif", desc: "Hand curved to form the shape of the letter 'C'." },
  { letter: "D", image: "/images/sign_D.gif", desc: "Index finger pointing up, other fingers forming a circle with the thumb." },
  { letter: "E", image: "/images/sign_E.gif", desc: "Fingers curled inward, resting on the thumb." },
  { letter: "F", image: "/images/sign_F.gif", desc: "Index finger and thumb touching, other three fingers extended upward." },
  { letter: "G", image: "/images/sign_G.gif", desc: "Index finger pointing sideways, thumb pointing parallel to it." },
  { letter: "H", image: "/images/sign_H.gif", desc: "Index and middle fingers pointing sideways, together." },
  { letter: "I", image: "/images/sign_I.gif", desc: "Pinky finger pointing up, other fingers closed in a fist." },
  { letter: "J", image: "/images/sign_J.gif", desc: "Pinky finger extended and drawing a 'J' shape in the air." },
  { letter: "K", image: "/images/sign_K.gif", desc: "Index and middle fingers pointing up, thumb resting between them." },
  { letter: "L", image: "/images/sign_L.gif", desc: "Index finger pointing up, thumb pointing out to form an 'L'." },
  { letter: "M", image: "/images/sign_M.gif", desc: "Three fingers folded over the thumb." },
  { letter: "N", image: "/images/sign_N.gif", desc: "Two fingers folded over the thumb." },
  { letter: "O", image: "/images/sign_O.gif", desc: "Fingers curved inward, tips touching the thumb to form an 'O'." },
  { letter: "P", image: "/images/sign_P.gif", desc: "Index finger pointing forward, middle finger pointing down, thumb resting between them." },
  { letter: "Q", image: "/images/sign_Q.gif", desc: "Index finger and thumb pointing down, slightly apart." },
  { letter: "R", image: "/images/sign_R.gif", desc: "Index and middle fingers crossed." },
  { letter: "S", image: "/images/sign_S.gif", desc: "Fist closed tightly, thumb wrapped across the front of the fingers." },
  { letter: "T", image: "/images/sign_T.gif", desc: "Fist closed, thumb tucked between the index and middle fingers." },
  { letter: "U", image: "/images/sign_U.gif", desc: "Index and middle fingers pointing up and together." },
  { letter: "V", image: "/images/sign_V.gif", desc: "Index and middle fingers pointing up and separated (V-shape)." },
  { letter: "W", image: "/images/sign_W.gif", desc: "Three fingers pointing up and separated (W-shape)." },
  { letter: "X", image: "/images/sign_X.gif", desc: "Index finger bent into a hook shape, other fingers closed in a fist." },
  { letter: "Y", image: "/images/sign_Y.gif", desc: "Thumb and pinky finger extended out, other fingers closed in a fist." },
  { letter: "Z", image: "/images/sign_Z.gif", desc: "Index finger extended and drawing a 'Z' shape in the air." }
];

function Learn() {
  const navigate = useNavigate();
  const [practiceLetter, setPracticeLetter] = useState(null);
  const [practiceStatus, setPracticeStatus] = useState("Show your hand sign to the camera...");

  const handlePracticeDetection = ({ sign, confidence }) => {
    if (!practiceLetter) return;
    const confPct = Math.round(confidence * 100);
    if (sign === practiceLetter && confPct >= 50) {
      setPracticeStatus(`Correct! Detection accuracy: ${confPct}%. Shall we move to the next letter?`);
    } else if (sign) {
      setPracticeStatus(`Detected: ${sign} (${confPct}%). Try again!`);
    } else {
      setPracticeStatus("Show your hand sign to the camera...");
    }
  };

  const handleNextLetter = () => {
    const currentIndex = signsData.findIndex(s => s.letter === practiceLetter);
    const nextIndex = (currentIndex + 1) % signsData.length;
    setPracticeLetter(signsData[nextIndex].letter);
    setPracticeStatus("Show your hand sign to the camera...");
  };

  if (practiceLetter) {
    const currentSign = signsData.find(s => s.letter === practiceLetter);
    const isCorrect = practiceStatus.startsWith("Correct");
    
    return (
      <div className="container" style={{ padding: "20px" }}>
        <button className="btn btn-ghost" onClick={() => setPracticeLetter(null)} style={{ marginBottom: "20px" }}>
          ← Back to Dictionary
        </button>
        <h1 className="logo" style={{ textAlign: "center", marginBottom: "40px" }}>Practice: Letter {practiceLetter}</h1>
        
        <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <div className="card" style={{ maxWidth: '400px', flex: '1', textAlign: 'center', padding: '20px' }}>
            <h2 style={{ fontSize: "2rem", marginBottom: "15px", color: "#4caf50" }}>Target: {practiceLetter}</h2>
            <img src={currentSign.image} alt={practiceLetter} style={{ width: "100%", borderRadius: "8px", marginBottom: "15px" }} />
            <p style={{ color: "#aaa", fontSize: "1rem" }}>{currentSign.desc}</p>
          </div>
          
          <div style={{ flex: '1', minWidth: '350px', maxWidth: '600px' }}>
            <WebcamFeed onDetection={handlePracticeDetection} continuous={true} />
            <div style={{ 
              marginTop: '20px', 
              padding: '20px', 
              background: isCorrect ? '#2e7d32' : '#333', 
              borderRadius: '8px', 
              textAlign: 'center',
              transition: 'background 0.3s ease'
            }}>
              <p style={{ fontSize: '1.2rem', margin: '0 0 15px 0', fontWeight: 'bold' }}>{practiceStatus}</p>
              {isCorrect && (
                <button className="btn btn-primary" onClick={handleNextLetter} style={{ fontSize: '1.1rem', padding: '10px 20px' }}>
                  Yes, Next Letter ➔
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "20px" }}>
      <button className="btn btn-ghost" onClick={() => navigate(-1)} style={{ marginBottom: "20px" }}>
        ← Back
      </button>
      <h1 className="logo" style={{ textAlign: "center", marginBottom: "40px" }}>Learn ASL Signs</h1>
      
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px" }}>
        {signsData.map((sign) => (
          <div key={sign.letter} className="card" style={{ textAlign: "center", padding: "20px", display: "flex", flexDirection: "column" }}>
            <h2 style={{ fontSize: "2rem", marginBottom: "10px", color: "#4caf50" }}>{sign.letter}</h2>
            <img 
              src={sign.image} 
              alt={`ASL sign for ${sign.letter}`} 
              style={{ width: "100%", height: "200px", objectFit: "cover", borderRadius: "8px", marginBottom: "15px" }} 
            />
            <p style={{ color: "#aaa", fontSize: "0.9rem", flex: 1 }}>{sign.desc}</p>
            <button 
              className="btn btn-primary" 
              style={{ marginTop: '15px', width: '100%' }}
              onClick={() => setPracticeLetter(sign.letter)}
            >
              Practice
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Learn;
