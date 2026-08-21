import { FiMoon, FiSun } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${
        theme === "dark" ? "light" : "dark"
      } theme`}
      className="
        flex h-10 w-10 items-center justify-center
        rounded-xl
        border border-[var(--border-color)]
        bg-[var(--bg-card)]
        text-[var(--text-secondary)]
        transition-all duration-300
        hover:bg-[var(--bg-card-hover)]
        hover:text-[var(--text-primary)]
        active:scale-95
      "
    >
      {theme === "dark" ? (
        <FiSun size={18} />
      ) : (
        <FiMoon size={18} />
      )}
    </button>
  );
};

export default ThemeToggle;