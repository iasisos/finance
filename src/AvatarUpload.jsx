
import { useEffect, useState } from "react";
import "./AvatarUpload.css";

export default function AvatarUpload({
  supabase,
  userId,
  currentPath,
  onUploaded,
  onRemoved
}) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [savedUrl, setSavedUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    let active = true;

    async function loadAvatar() {
      setSavedUrl("");

      if (!currentPath) return;

      const { data, error } = await supabase.storage
        .from("avatars")
        .createSignedUrl(currentPath, 3600);

      if (active && !error && data?.signedUrl) {
        setSavedUrl(data.signedUrl);
      }

      if (active && error) {
        setMessage("Could not load your saved photo.");
      }
    }

    loadAvatar();

    return () => {
      active = false;
    };
  }, [currentPath, supabase]);

  const choosePhoto = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      setMessage("Please select JPG, PNG or WEBP.");
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      setMessage("Your image must be smaller than 5 MB.");
      return;
    }

    setFile(selected);
    setMessage("");
  };

  const uploadPhoto = async () => {
    if (!file || !userId || loading) return;

    setLoading(true);
    setMessage("");

    try {
      const extension = file.name.split(".").pop().toLowerCase();
      const path = `${userId}/${crypto.randomUUID()}.${extension}`;

      const { error } = await supabase.storage
        .from("avatars")
        .upload(path, file, {
          contentType: file.type,
          upsert: false
        });

      if (error) throw error;

      await onUploaded(path);
      setFile(null);
      setMessage("Your photo was saved successfully! ✨");
    } catch (error) {
      setMessage(error.message || "Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  const removePhoto = async () => {
    if (!currentPath || loading) return;

    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.storage
        .from("avatars")
        .remove([currentPath]);

      if (error) throw error;

      await onRemoved();
      setFile(null);
      setSavedUrl("");
      setMessage("Photo removed successfully.");
    } catch (error) {
      setMessage(error.message || "Could not remove photo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="avatar-upload">
      <div className="avatar-preview">
        {preview || savedUrl ? (
          <img src={preview || savedUrl} alt="Your avatar" />
        ) : (
          <div className="avatar-placeholder">✦</div>
        )}
      </div>

      <h3>Your miniature avatar</h3>
      <p>Upload a photo to create your own finance companion.</p>

      <label className="avatar-select">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={choosePhoto}
          disabled={loading}
        />
        Choose your photo
      </label>

      {file && (
        <button
          className="avatar-save"
          onClick={uploadPhoto}
          disabled={loading}
        >
          {loading ? "Uploading..." : "Save photo ✨"}
        </button>
      )}

      {currentPath && !file && (
        <button
          className="avatar-remove"
          onClick={removePhoto}
          disabled={loading}
        >
          Remove photo
        </button>
      )}

      {message && (
        <p className="avatar-message" role="status">
          {message}
        </p>
      )}

      <small>JPG, PNG or WEBP · Maximum 5 MB</small>
    </div>
  );
}
