import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabaseClient";

export default function Profile() {
  const { user, showToast, loading, refresh } = useApp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(
        (user.user_metadata?.full_name as string | undefined) ||
          user.email?.split("@")[0] ||
          "Explorer"
      );
      setAvatarUrl((user.user_metadata?.avatar_url as string | undefined) || "");
    }
  }, [user]);

  if (loading) {
    return (
      <div className="container page">
        <div className="empty-state">
          <h3>Loading profile…</h3>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container page">
        <div className="empty-state">
          <div className="emoji">🔒</div>
          <h3>Sign in required</h3>
          <p>Log in to view your profile.</p>
        </div>
      </div>
    );
  }

  const currentUser = user;
  const userId = currentUser.id;

  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    fullName || "Explorer"
  )}&background=2563eb&color=fff&bold=true`;

  const displayAvatar = avatarUrl.trim() || fallbackAvatar;

  async function syncProfileRow(name: string, avatar: string) {
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      full_name: name,
      avatar_url: avatar,
    });
    if (error) {
      console.error("profiles upsert:", error.message);
    }
  }

  async function handleAvatarUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select an image file");
      return;
    }

    if (file.size > 1 * 1024 * 1024) {
      showToast("Image must be under 1MB");
      return;
    }

    setUploading(true);

    const reader = new FileReader();

    reader.onload = async () => {
      const base64Url = reader.result as string;

      const { error } = await supabase.auth.updateUser({
        data: { avatar_url: base64Url },
      });

      if (error) {
        setUploading(false);
        e.target.value = "";
        showToast(`Avatar save failed: ${error.message}`);
        return;
      }

      await syncProfileRow(fullName.trim() || "Explorer", base64Url);

      const { error: syncError } = await supabase
        .from("reviews")
        .update({ avatar_url: base64Url })
        .eq("user_id", userId);

      if (syncError) {
        console.error("sync avatar to reviews:", syncError.message);
      }

      setUploading(false);
      e.target.value = "";
      setAvatarUrl(base64Url);
      await refresh();
      showToast("Avatar updated ✓");
    };

    reader.onerror = () => {
      setUploading(false);
      showToast("Could not read image file");
    };

    reader.readAsDataURL(file);
  }

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    setSavingProfile(true);

    const cleanName = fullName.trim() || "Explorer";
    const cleanAvatar = avatarUrl.trim();

    const { error } = await supabase.auth.updateUser({
      data: {
        full_name: cleanName,
        avatar_url: cleanAvatar,
      },
    });

    if (error) {
      setSavingProfile(false);
      showToast(`Update failed: ${error.message}`);
      return;
    }

    await syncProfileRow(cleanName, cleanAvatar);

    const { error: syncError } = await supabase
      .from("reviews")
      .update({
        author: cleanName,
        avatar_url: cleanAvatar,
      })
      .eq("user_id", userId);

    if (syncError) {
      console.error("sync profile to reviews:", syncError.message);
    }

    setSavingProfile(false);
    await refresh();
    showToast("Profile updated ✓");
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();

    if (newPassword.length < 8) {
      return showToast("Password must be at least 8 characters long.");
    }

    if (newPassword !== confirmPassword) {
      return showToast("Passwords do not match.");
    }

    setSavingPass(true);

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    setSavingPass(false);

    if (error) {
      showToast(`Password update failed: ${error.message}`);
      return;
    }

    setNewPassword("");
    setConfirmPassword("");
    showToast("Password changed ✓");
  }

  return (
    <div className="container page">
      <div className="page-header">
        <h1>Profile</h1>
        <p>Manage your SuroyX account details, avatar, and password.</p>
      </div>

      <div className="profile-card">
        <div className="profile-avatar-wrap">
          <button
            type="button"
            className="profile-avatar-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            title="Click to change avatar"
            aria-label="Upload avatar"
          >
            <img
              src={displayAvatar}
              alt={fullName}
              className="profile-avatar"
              onError={(e) => {
                e.currentTarget.src = fallbackAvatar;
              }}
            />
            <span className="profile-avatar-overlay">
              {uploading ? (
                "…"
              ) : (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              )}
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleAvatarUpload}
          />

          <div>
            <h2 className="profile-name">{fullName || "Explorer"}</h2>
            <p className="profile-email">{currentUser.email}</p>
          </div>
        </div>

        <hr className="profile-divider" />

        <form onSubmit={handleSaveProfile} className="auth-form">
          <label className="field">
            <span>Display Name</span>
            <input
              type="text"
              placeholder="Your name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </label>

          <button
            className="btn btn-primary auth-submit"
            type="submit"
            disabled={savingProfile}
          >
            {savingProfile ? "Saving…" : "Save Profile"}
          </button>
        </form>

        <hr className="profile-divider" />

        <h2 className="profile-section-title">Change Password</h2>

        <form onSubmit={handleChangePassword} className="auth-form" noValidate>
          <label className="field">
            <span>New Password</span>
            <div className="password-wrap">
              <input
                type={showNewPass ? "text" : "password"}
                placeholder="Enter new password (min 8 chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowNewPass((v) => !v)}
                aria-label={showNewPass ? "Hide password" : "Show password"}
                title={showNewPass ? "Hide password" : "Show password"}
              >
                {showNewPass ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.77 21.77 0 0 1-3.17 4.39" />
                    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </label>

          <label className="field">
            <span>Confirm New Password</span>
            <div className="password-wrap">
              <input
                type={showConfirmPass ? "text" : "password"}
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPass((v) => !v)}
                aria-label={showConfirmPass ? "Hide password" : "Show password"}
                title={showConfirmPass ? "Hide password" : "Show password"}
              >
                {showConfirmPass ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.77 21.77 0 0 1-3.17 4.39" />
                    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </label>

          <button
            className="btn btn-primary auth-submit"
            type="submit"
            disabled={savingPass}
          >
            {savingPass ? "Updating…" : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  );
}