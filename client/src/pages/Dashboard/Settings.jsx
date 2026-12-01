import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiBell,
  FiCheck,
  FiChevronRight,
  FiMoon,
  FiShield,
  FiUser,
} from "react-icons/fi";
import { useTheme } from "../../context/ThemeContext";
import api from "../../services/api";

const Settings = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [studyReminder, setStudyReminder] = useState(true);
  const [weeklyReport, setWeeklyReport] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    api
      .get("/users/me")
      .then((res) => {
        const prefs = res.data?.user?.preferences;
        if (prefs) {
          if (typeof prefs.emailNotifications === "boolean") {
            setEmailNotifications(prefs.emailNotifications);
          }
          if (typeof prefs.studyReminder === "boolean") {
            setStudyReminder(prefs.studyReminder);
          }
          if (typeof prefs.weeklyReport === "boolean") {
            setWeeklyReport(prefs.weeklyReport);
          }
        }
      })
      .catch((err) => {
        console.error("Failed to fetch settings:", err);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSavedNotice("");
    try {
      await api.patch("/users/me", {
        preferences: {
          emailNotifications,
          studyReminder,
          weeklyReport,
          theme,
        },
      });
      setSavedNotice("Settings saved successfully.");
      setTimeout(() => setSavedNotice(""), 3000);
    } catch (err) {
      console.error("Failed to save settings:", err);
      setSavedNotice("Could not save settings. Please try again.");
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
          Preferences
        </p>

        <h1 className="mt-1 text-3xl font-bold tracking-tight">Settings</h1>

        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Customize your Smart Study Buddy experience.
        </p>
      </motion.div>

      {/* Account Settings */}
      <SettingSection
        icon={<FiUser size={19} />}
        title="Account"
        description="Manage your account preferences"
      >
        <SettingRow
          title="Profile Information"
          description="Update your name, email and profile details"
          onClick={() => navigate("/dashboard/profile")}
          action={
            <FiChevronRight size={17} className="text-[var(--text-muted)]" />
          }
        />

        <SettingRow
          title="Password & Security"
          description="Manage your password and account security"
          action={
            <FiChevronRight size={17} className="text-[var(--text-muted)]" />
          }
        />
      </SettingSection>

      {/* Notifications */}
      <SettingSection
        icon={<FiBell size={19} />}
        title="Notifications"
        description="Choose what notifications you receive"
      >
        <ToggleRow
          title="Email Notifications"
          description="Receive important updates through email"
          enabled={emailNotifications}
          setEnabled={setEmailNotifications}
        />

        <ToggleRow
          title="Study Reminders"
          description="Get reminders to keep your learning streak"
          enabled={studyReminder}
          setEnabled={setStudyReminder}
        />

        <ToggleRow
          title="Weekly Progress Report"
          description="Receive a summary of your weekly learning activity"
          enabled={weeklyReport}
          setEnabled={setWeeklyReport}
        />
      </SettingSection>

      {/* Appearance */}
      <SettingSection
        icon={<FiMoon size={19} />}
        title="Appearance"
        description="Customize how Smart Study Buddy looks"
      >
        <SettingRow
          title="Theme"
          description={`Currently using the ${theme} theme (click to toggle)`}
          onClick={toggleTheme}
          action={
            <span className="rounded-lg bg-[#6C63FF]/10 px-3 py-1.5 text-xs font-semibold capitalize text-[#9B94FF]">
              {theme}
            </span>
          }
        />
      </SettingSection>

      {/* Privacy */}
      <SettingSection
        icon={<FiShield size={19} />}
        title="Privacy & Security"
        description="Control your privacy and security preferences"
      >
        <SettingRow
          title="Privacy Settings"
          description="Manage how your learning data is used"
          action={
            <FiChevronRight size={17} className="text-[var(--text-muted)]" />
          }
        />

        <SettingRow
          title="Active Sessions"
          description="Review devices currently signed into your account"
          action={
            <FiChevronRight size={17} className="text-[var(--text-muted)]" />
          }
        />
      </SettingSection>

      {/* Save */}
      <div className="flex flex-wrap items-center justify-end gap-4">
        {savedNotice && (
          <span className="text-xs font-medium text-emerald-400">
            {savedNotice}
          </span>
        )}
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[var(--primary)]/20 transition hover:-translate-y-0.5 hover:bg-[var(--primary-hover)] disabled:opacity-60"
        >
          <FiCheck size={17} />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
};

const SettingSection = ({ icon, title, description, children }) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)]"
    >
      <div className="border-b border-[var(--border-color)] p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6C63FF]/10 text-[#8B83FF]">
            {icon}
          </div>

          <div>
            <h2 className="text-base font-bold">{title}</h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {description}
            </p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-[var(--border-color)]">{children}</div>
    </motion.section>
  );
};

const SettingRow = ({ title, description, action, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-[var(--bg-card-hover)]"
    >
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 text-xs text-[var(--text-muted)]">{description}</p>
      </div>
      {action}
    </button>
  );
};

const ToggleRow = ({ title, description, enabled, setEnabled }) => {
  return (
    <div className="flex items-center justify-between gap-5 p-5">
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 text-xs text-[var(--text-muted)]">{description}</p>
      </div>

      <button
        type="button"
        onClick={() => setEnabled(!enabled)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          enabled ? "bg-[var(--primary)]" : "bg-[var(--border-color)]"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
            enabled ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
};

export default Settings;
