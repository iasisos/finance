import { useEffect, useMemo, useState } from "react";
import "./MiniBuddy.css";

const OUTFITS = [
  { id: "hoodie", label: "Signature hoodie", image: "/buddy/buddy-hoodie.png" },
  { id: "casual", label: "Striped shirt + blue jeans", image: "/buddy/buddy-casual.png" },
  { id: "night", label: "Night pajamas", image: "/buddy/buddy-night.png" }
];

const ACTIONS = [
  { id: "idle", message: "A little progress every day adds up. ✨" },
  { id: "wave", message: "Hey! Glad you're here! 👋" },
  { id: "walk", message: "Let's take one step at a time! 🚶" },
  { id: "dance", message: "Look at you go! Keep it up! 🎉" },
  { id: "bounce", message: "Your money goals are cheering you on! 💜" },
  { id: "sleep", message: "Taking a little rest. You've earned it. 😴" }
];

function localDayNumber(date) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

export default function MiniBuddy({ name = "Buddy" }) {
  const [now, setNow] = useState(() => new Date());
  const [action, setAction] = useState("idle");
  const [message, setMessage] = useState(`Hi ${name}! Let's make today count. ✨`);
  const [manualOutfit, setManualOutfit] = useState(null);

  // Re-check the local date periodically so the outfit rotates after midnight.
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Random little gestures and encouraging messages while the dashboard is open.
  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
      setAction(next.id);
      setMessage(next.message);
    }, 8500 + Math.floor(Math.random() * 5000));
    return () => window.clearInterval(timer);
  }, []);

  const outfitIndex = localDayNumber(now) % OUTFITS.length;
  const outfit = OUTFITS[manualOutfit ?? outfitIndex];

  const act = (id) => {
    const selected = ACTIONS.find((item) => item.id === id) || ACTIONS[0];
    setAction(selected.id);
    setMessage(selected.message);
  };

  return (
    <aside className="mf-buddy" aria-label="MyFinance Buddy companion">
      <div className="mf-buddy-bubble" aria-live="polite">{message}</div>
      <button
        type="button"
        className={`mf-buddy-stage gesture-${action}`}
        onClick={() => act("wave")}
        aria-label="Make your buddy wave"
        title="Say hello to your buddy"
      >
        <img src={outfit.image} alt={`MyFinance Buddy wearing ${outfit.label}`} />
        <span className="mf-buddy-spark">✦</span>
      </button>
      <div className="mf-buddy-caption">{outfit.label}</div>
      <div className="mf-buddy-controls" aria-label="Buddy actions">
        <button type="button" onClick={() => act("wave")} aria-label="Wave">👋</button>
        <button type="button" onClick={() => act("walk")} aria-label="Walk">🚶</button>
        <button type="button" onClick={() => act("dance")} aria-label="Dance">🎉</button>
        <button type="button" onClick={() => act("sleep")} aria-label="Sleep">😴</button>
        <button
          type="button"
          onClick={() => setManualOutfit((current) => current === null ? (outfitIndex + 1) % OUTFITS.length : (current + 1) % OUTFITS.length)}
          aria-label="Change outfit"
          title="Change outfit"
        >👕</button>
      </div>
    </aside>
  );
}
