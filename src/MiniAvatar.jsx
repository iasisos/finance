
import { useEffect, useState } from "react";
import "./MiniAvatar.css";

export default function MiniAvatar({ supabase, avatarPath, name = "Friend" }) {
  const [avatarUrl, setAvatarUrl] = useState("");
  const [message, setMessage] = useState(false);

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

  return (
    <div className="mini-avatar-walker">
      <button
        className="mini-avatar-character"
        onClick={() => setMessage(!message)}
        aria-label="Talk to your finance companion"
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt="Your miniature companion" />
        ) : (
          <span>✦</span>
        )}

        <span className="avatar-shadow" />
      </button>

      {message && (
        <div className="mini-avatar-message">
          Hey {name}! 👋
          <br />
          Let's make today a great money day! 💰
        </div>
      )}
    </div>
  );
}
