
import { useEffect, useState } from "react";
import "./MiniBuddy.css";

export default function MiniBuddy({
  supabase,
  avatarPath,
  name = "Buddy"
}) {
  const [avatarUrl, setAvatarUrl] = useState("");
  const [gesture, setGesture] = useState("idle");
  const [message, setMessage] = useState(
    `Hey ${name}! Ready to save some money? ✨`
  );
<img src="/ssg.jpeg" alt="MyFinance Buddy" />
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

  const interact = (action) => {
    const actions = {
      wave: {
        text: "Hello! Happy to see you! 👋",
        gesture: "wave"
      },
      dance: {
        text: "Woohoo! You're doing amazing! 🎉",
        gesture: "dance"
      },
      walk: {
        text: "Let's go! One step at a time! 🚶",
        gesture: "walk"
      },
      sleep: {
        text: "Rest time. Your money can wait! 😴",
        gesture: "sleep"
      },
      idle: {
        text: `Hey ${name}! Need a little motivation? 💜`,
        gesture: "idle"
      }
    };

    setGesture(actions[action].gesture);
    setMessage(actions[action].text);
  };

  return (
    <div className="mini-buddy-widget">
      <div className="buddy-message">
        {message}
      </div>

      <div
        className={`buddy-character buddy-${gesture}`}
        onClick={() => interact("wave")}
        title="Click your buddy!"
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="Your miniature buddy"
          />
        ) : (
          <div className="buddy-placeholder">
            <span>🧑🏻‍🚀</span>
          </div>
        )}
      </div>

      <div className="buddy-controls">
        <button onClick={() => interact("wave")}>
          👋
        </button>
        <button onClick={() => interact("walk")}>
          🚶
        </button>
        <button onClick={() => interact("dance")}>
          🎉
        </button>
        <button onClick={() => interact("sleep")}>
          😴
        </button>
      </div>
    </div>
  );
}
