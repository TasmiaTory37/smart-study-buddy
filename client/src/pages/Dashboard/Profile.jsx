import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FiBookOpen,
  FiCalendar,
  FiCheck,
  FiEdit3,
  FiMail,
  FiTarget,
  FiUser,
  FiX,
} from "react-icons/fi";
import { onAuthStateChanged, updateProfile } from "firebase/auth";

import { auth } from "../../firebase/firebase";
import api from "../../services/api";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [stats, setStats] = useState({
    materialsCount: 0,
    quizzesCount: 0,
    streakDays: 0,
    accuracy: 0,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        api
          .get("/users/me")
          .then((res) => {
            if (res.data?.user) {
              setProfileData(res.data.user);
              setNameInput(res.data.user.name || currentUser.displayName || "");
            }
            if (res.data?.stats) {
              setStats(res.data.stats);
            }
          })
          .catch((err) => {
            console.error("Failed to fetch profile:", err);
          });
      }
    });

    return () => unsubscribe();
  }, []);

  const displayName =
    profileData?.name ||
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "Student";

  const email = profileData?.email || user?.email || "No email available";
  const avatarLetter = displayName.charAt(0).toUpperCase();

  const handleSaveName = async (e) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;

    setSaving(true);
    try {
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: trimmed }).catch(
          () => {}
        );
      }
      const res = await api.patch("/users/me", { name: trimmed });
      if (res.data?.user) {
        setProfileData(res.data.user);
      }
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to update profile:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-[#8B83FF]">
          Account
        </p>

        <h1 className="mt-1 text-3xl font-bold tracking-tight">My Profile</h1>

        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Manage your personal information and learning profile.
        </p>
      </motion.div>

      {/* Profile Hero */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 sm:p-8"
      >
        <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#6C63FF]/10 blur-[90px]" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={displayName}
              className="h-24 w-24 rounded-3xl object-cover shadow-lg"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-[#6C63FF] to-[#00D1FF] text-3xl font-bold text-white shadow-xl shadow-[#6C63FF]/20">
              {avatarLetter}
            </div>
          )}

          <div className="flex-1">
            {isEditing ? (
              <form
                onSubmit={handleSaveName}
                className="flex flex-wrap items-center gap-2"
              >
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
                  placeholder="Your full name"
                  required
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[var(--primary-hover)] disabled:opacity-60"
                >
                  <FiCheck size={14} />
                  {saving ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setNameInput(displayName);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]"
                >
                  <FiX size={14} />
                  Cancel
                </button>
              </form>
            ) : (
              <h2 className="text-2xl font-bold">{displayName}</h2>
            )}

            <div className="mt-2 flex items-center gap-2 text-sm text-[var(--text-muted)]">
              <FiMail size={15} />
              {email}
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <FiCalendar size={14} />
              Smart Study Buddy Member
            </div>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={() => {
                setNameInput(displayName);
                setIsEditing(true);
              }}
              className="flex w-fit items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm font-semibold transition hover:bg-[var(--bg-card-hover)]"
            >
              <FiEdit3 size={16} />
              Edit Profile
            </button>
          )}
        </div>
      </motion.section>

      {/* Information */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6C63FF]/10 text-[#8B83FF]">
              <FiUser size={19} />
            </div>

            <div>
              <h2 className="text-base font-bold">Personal Information</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Your account details
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <InfoRow label="Full Name" value={displayName} />
            <InfoRow label="Email Address" value={email} />
            <InfoRow
              label="Account Type"
              value={profileData?.accountType || "Student"}
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00D1FF]/10 text-[#22D3EE]">
              <FiBookOpen size={19} />
            </div>

            <div>
              <h2 className="text-base font-bold">Learning Overview</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Your current learning stats
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <MiniStat
              icon={<FiBookOpen />}
              value={String(stats.materialsCount)}
              label="Materials"
            />
            <MiniStat
              icon={<FiTarget />}
              value={String(stats.quizzesCount)}
              label="Quizzes"
            />
            <MiniStat
              icon={<FiCalendar />}
              value={String(stats.streakDays)}
              label="Day Streak"
            />
            <MiniStat
              icon={<FiTarget />}
              value={`${stats.accuracy}%`}
              label="Accuracy"
            />
          </div>
        </motion.div>
      </section>
    </div>
  );
};

const InfoRow = ({ label, value }) => {
  return (
    <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4">
      <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
};

const MiniStat = ({ icon, value, label }) => {
  return (
    <div className="rounded-xl border border-[var(--border-color)] p-4">
      <div className="text-[var(--text-muted)]">{icon}</div>
      <p className="mt-3 text-xl font-bold">{value}</p>
      <p className="text-[10px] text-[var(--text-muted)]">{label}</p>
    </div>
  );
};

export default Profile;
