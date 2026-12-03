
import { useEffect, useState } from "react";
import "./MiniCompanion.css";

export default function MiniCompanion({
  supabase,
  avatarPath,
  name = "Friend",
  dailyBudget = 0,
  spentToday = 0
}) {
  const [avatarUrl, setAvatarUrl] = useState("");
  const [message, setMessage] = useState("");
  const [showMessage, setShowMessage] = useState(true);

  const greetings = [
    `Hey ${name}! Ready for a lovely day? 🌸`,
    "Remember, little savings make big dreams!",
    "Let's keep your spending mindful today!",
    "I'm so proud of your progress! ✨",
    "Every rupee saved brings you closer to your goals!"
  ];

  useEffect(() => {
    let active = true;

    async function loadAvatar() {
      if (!avatarPath) {
        setAvatarUrl("");
        return;
      }

      const { data, error } = await supabase.storage
        .from("avatars")
        .createSignedUrl(avatarPath, 3600);

      if (active && !error) {
        setAvatarUrl(data.signedUrl);
      }
    }

    loadAvatar();

    return () => {
      active = false;
    };
  }, [avatarPath, supabase]);

  useEffect(() => {
    setMessage(`Hey ${name}! Welcome back! 💗`);
  }, [name]);

  const talk = () => {
    const today = Number(spentToday);
    const budget = Number(dailyBudget);

    if (budget > 0 && today > budget) {
      setMessage("Oops! You crossed today's comfort zone. Let's be mindful! 🌷");
    } else if (budget > 0) {
      setMessage("You're doing great! Keep your daily budget balanced! ✨");
    } else {
      setMessage(
        greetings[Math.floor(Math.random() * greetings.length)]
      );
    }

    setShowMessage(true);
  };

  return (
    <div className="mini-companion">
      {showMessage && (
        <div className="mini-chat">
          {message}
          <button
            onClick={() => setShowMessage(false)}
            aria-label="Close message"
          >
            ×
          </button>
        </div>
      )}

      <button
        className="mini-character"
        onClick={talk}
        aria-label="Talk to your finance companion"
      >
        <div className="mini-shadow" />

        <div className="mini-body">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Your miniature companion" />
          ) : (
            <div className="mini-placeholder">✦</div>
          )}
        </div>

        <span className="mini-sparkle">✦</span>
        <span className="mini-heart">♥</span>
      </button>

      <span className="mini-caption">
        Your money buddy 💗
      </span>
    </div>
  );
}
