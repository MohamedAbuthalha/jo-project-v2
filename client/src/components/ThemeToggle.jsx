import React from "react";
import { useTheme } from "../contexts/ThemeContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="theme-toggle"
    >
      <div className={`theme-toggle-track ${isDark ? "dark" : ""}`}>
        <div className="theme-toggle-thumb" />
      </div>
      <span className="theme-toggle-label">
        {isDark ? "Dark mode" : "Light mode"}
      </span>
    </button>
  );
}