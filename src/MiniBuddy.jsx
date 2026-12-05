
import { useEffect, useState } from "react";
import "./MiniBuddy.css";

const outfits = ["hoodie", "casual", "nightwear"];

const activities = [
  {
    gesture: "walk",
    message: "Let's take a little walk! 🚶"
  },
  {
    gesture: "dance",
    message: "Woohoo! You're doing amazing! 🎉"
  },
  {
    gesture: "wave",
    message: "Hey! Happy to see you! 👋"
  },
  {
    gesture: "sleep",
    message: "A little rest never hurts! 😴"
  },
  {
    gesture: "idle",
    message: "Remember to save a little today! 💜"
  }
];

function getDailyOutfit() {
  const day = Math.floor(
    Date.now() / 86400000
  );

  return outfits[day % outfits.length];
}

export default function MiniBuddy({
  supabase,
  avatarPath,
  name = "Buddy"
}) {
  const [avatarUrl, setAvatarUrl] = useState("");
  const [gesture, setGesture] = useState("idle");
  const [outfit, setOutfit] = useState(getDailyOutfit);
  const [message, setMessage] = useState(
    `Hey ${name}! Ready for today? ✨`
  );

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

  // Change outfit automatically when the calendar day changes.
  useEffect(() => {
    const timer = setInterval(() => {
      setOutfit(getDailyOutfit());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  // Random activities.
  useEffect(() => {
    const timer = setInterval(() => {
      const activity =
        activities[
          Math.floor(Math.random() * activities.length)
        ];

      setGesture(activity.gesture);
      setMessage(activity.message);
    }, 18000);

    return () => clearInterval(timer);
  }, []);

  const interact = (action) => {
    const activity = activities.find(
      (item) => item.gesture === action
    );

    if (!activity) return;

    setGesture(activity.gesture);
    setMessage(activity.message);
  };

  return (
    <div className="mini-buddy-widget">

      <div className="buddy-message">
        {message}
      </div>

      <div
        className={`buddy-character buddy-${gesture} outfit-${outfit}`}
        onClick={() => interact("wave")}
        title="Click to interact with Buddy"
      >
        <div className="buddy-photo">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={`${name}'s miniature face`}
            />
          ) : (
            <span>😊</span>
          )}
        </div>

        <img
          className="buddy-body"
          src={`/buddy-${outfit}.png`}
          alt={`${outfit} outfit`}
        />
      </div>

      <small className="buddy-outfit-label">
        Today's outfit: {outfit}
      </small>

      <div className="buddy-controls">
        <button onClick={() => interact("wave")}>👋</button>
        <button onClick={() => interact("walk")}>🚶</button>
        <button onClick={() => interact("dance")}>🎉</button>
        <button onClick={() => interact("sleep")}>😴</button>
      </div>

    </div>
  );
}
