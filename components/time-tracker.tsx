"use client";

import { useState, useEffect, useCallback, type CSSProperties } from "react";
import { TimerDisplay } from "./timer-display";
import { TimerControls } from "./timer-controls";
import { TimerSettings } from "./timer-settings";
import { SessionStats } from "./session-stats";
import { Timer, Settings, BarChart3 } from "lucide-react";

export type TimerState = "idle" | "running" | "paused" | "completed";
export type TimerMode = "focus" | "shortBreak" | "longBreak";
export type ColorTheme =
  | "blue"
  | "red"
  | "green"
  | "cyan"
  | "purple"
  | "yellow";

export interface TimerConfig {
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  sessionsUntilLongBreak: number;
}

export interface Session {
  id: string;
  mode: TimerMode;
  duration: number;
  completedAt: Date;
}

const DEFAULT_CONFIG: TimerConfig = {
  focusDuration: 25 * 60,
  shortBreakDuration: 5 * 60,
  longBreakDuration: 15 * 60,
  sessionsUntilLongBreak: 4,
};

const SETTINGS_STORAGE_KEY = "focus-flow-settings";

const COLOR_THEMES: Record<ColorTheme, CSSProperties> = {
  blue: {
    "--primary": "oklch(0.62 0.12 230)",
    "--primary-foreground": "oklch(0.16 0.03 250)",
    "--accent": "oklch(0.54 0.09 260)",
    "--accent-foreground": "oklch(0.16 0.03 250)",
    "--ring": "oklch(0.62 0.12 230)",
    "--timer-safe": "oklch(0.62 0.12 230)",
    "--timer-warning": "oklch(0.7 0.12 85)",
    "--timer-urgent": "oklch(0.55 0.17 25)",
    "--chart-1": "oklch(0.62 0.12 230)",
  },
  red: {
    "--primary": "oklch(0.6 0.24 25)",
    "--primary-foreground": "oklch(0.16 0.03 250)",
    "--accent": "oklch(0.55 0.18 20)",
    "--accent-foreground": "oklch(0.16 0.03 250)",
    "--ring": "oklch(0.6 0.24 25)",
    "--timer-safe": "oklch(0.6 0.24 25)",
    "--timer-warning": "oklch(0.72 0.14 70)",
    "--timer-urgent": "oklch(0.55 0.17 25)",
    "--chart-1": "oklch(0.6 0.24 25)",
  },
  green: {
    "--primary": "oklch(0.6 0.16 150)",
    "--primary-foreground": "oklch(0.16 0.03 250)",
    "--accent": "oklch(0.58 0.14 140)",
    "--accent-foreground": "oklch(0.16 0.03 250)",
    "--ring": "oklch(0.6 0.16 150)",
    "--timer-safe": "oklch(0.6 0.16 150)",
    "--timer-warning": "oklch(0.7 0.14 100)",
    "--timer-urgent": "oklch(0.55 0.17 25)",
    "--chart-1": "oklch(0.6 0.16 150)",
  },
  cyan: {
    "--primary": "oklch(0.7 0.1 200)",
    "--primary-foreground": "oklch(0.16 0.03 250)",
    "--accent": "oklch(0.65 0.08 210)",
    "--accent-foreground": "oklch(0.16 0.03 250)",
    "--ring": "oklch(0.7 0.1 200)",
    "--timer-safe": "oklch(0.7 0.1 200)",
    "--timer-warning": "oklch(0.72 0.12 120)",
    "--timer-urgent": "oklch(0.55 0.17 25)",
    "--chart-1": "oklch(0.7 0.1 200)",
  },
  purple: {
    "--primary": "oklch(0.62 0.16 300)",
    "--primary-foreground": "oklch(0.16 0.03 250)",
    "--accent": "oklch(0.58 0.14 310)",
    "--accent-foreground": "oklch(0.16 0.03 250)",
    "--ring": "oklch(0.62 0.16 300)",
    "--timer-safe": "oklch(0.62 0.16 300)",
    "--timer-warning": "oklch(0.7 0.14 100)",
    "--timer-urgent": "oklch(0.55 0.17 25)",
    "--chart-1": "oklch(0.62 0.16 300)",
  },
  yellow: {
    "--primary": "oklch(0.85 0.12 95)",
    "--primary-foreground": "oklch(0.16 0.03 250)",
    "--accent": "oklch(0.82 0.1 100)",
    "--accent-foreground": "oklch(0.16 0.03 250)",
    "--ring": "oklch(0.85 0.12 95)",
    "--timer-safe": "oklch(0.85 0.12 95)",
    "--timer-warning": "oklch(0.76 0.16 85)",
    "--timer-urgent": "oklch(0.55 0.17 25)",
    "--chart-1": "oklch(0.85 0.12 95)",
  },
};

const getDurationForConfigMode = (m: TimerMode, conf: TimerConfig) => {
  switch (m) {
    case "focus":
      return conf.focusDuration;
    case "shortBreak":
      return conf.shortBreakDuration;
    case "longBreak":
      return conf.longBreakDuration;
  }
};

const validateConfig = (value?: Partial<TimerConfig>): TimerConfig => {
  const safeNumber = (n: unknown, fallback: number) =>
    typeof n === "number" && Number.isFinite(n) && n > 0 ? n : fallback;

  return {
    focusDuration: safeNumber(
      value?.focusDuration,
      DEFAULT_CONFIG.focusDuration
    ),
    shortBreakDuration: safeNumber(
      value?.shortBreakDuration,
      DEFAULT_CONFIG.shortBreakDuration
    ),
    longBreakDuration: safeNumber(
      value?.longBreakDuration,
      DEFAULT_CONFIG.longBreakDuration
    ),
    sessionsUntilLongBreak: safeNumber(
      value?.sessionsUntilLongBreak,
      DEFAULT_CONFIG.sessionsUntilLongBreak
    ),
  };
};

export function TimeTracker() {
  const [config, setConfig] = useState<TimerConfig>(DEFAULT_CONFIG);
  const [mode, setMode] = useState<TimerMode>("focus");
  const [state, setState] = useState<TimerState>("idle");
  const [timeRemaining, setTimeRemaining] = useState(config.focusDuration);
  const [totalTime, setTotalTime] = useState(config.focusDuration);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [colorTheme, setColorTheme] = useState<ColorTheme>("blue");

  const getDurationForMode = useCallback(
    (m: TimerMode) => {
      switch (m) {
        case "focus":
          return config.focusDuration;
        case "shortBreak":
          return config.shortBreakDuration;
        case "longBreak":
          return config.longBreakDuration;
      }
    },
    [config]
  );

  // Hydrate stored settings on first load
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw) as {
        config?: Partial<TimerConfig>;
        colorTheme?: ColorTheme;
      };

      const nextConfig = validateConfig(parsed.config);
      const nextTheme = parsed.colorTheme ?? "blue";
      const nextDuration = getDurationForConfigMode(mode, nextConfig);

      setColorTheme(nextTheme);
      setConfig(nextConfig);
      setTimeRemaining(nextDuration);
      setTotalTime(nextDuration);
    } catch (error) {
      console.warn("Failed to restore settings", error);
    }
  }, []);

  // Persist settings whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({ config, colorTheme })
      );
    } catch (error) {
      console.warn("Failed to save settings", error);
    }
  }, [config, colorTheme]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (state === "running" && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setState("completed");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [state, timeRemaining]);

  useEffect(() => {
    if (state === "completed") {
      const newSession: Session = {
        id: crypto.randomUUID(),
        mode,
        duration: totalTime,
        completedAt: new Date(),
      };
      setSessions((prev) => [...prev, newSession]);

      if (mode === "focus") {
        const newCount = sessionsCompleted + 1;
        setSessionsCompleted(newCount);

        if (newCount % config.sessionsUntilLongBreak === 0) {
          switchMode("longBreak");
        } else {
          switchMode("shortBreak");
        }
      } else {
        switchMode("focus");
      }
    }
  }, [state]);

  const switchMode = (newMode: TimerMode) => {
    const duration = getDurationForMode(newMode);
    setMode(newMode);
    setTimeRemaining(duration);
    setTotalTime(duration);
    setState("idle");
  };

  const handleStart = () => setState("running");
  const handlePause = () => setState("paused");
  const handleResume = () => setState("running");
  const handleReset = () => {
    setTimeRemaining(totalTime);
    setState("idle");
  };
  const handleSkip = () => {
    if (mode === "focus") {
      switchMode("shortBreak");
    } else {
      switchMode("focus");
    }
  };

  const handleConfigChange = (newConfig: TimerConfig) => {
    setConfig(newConfig);
    if (state === "idle") {
      const duration = getDurationForMode(mode);
      setTimeRemaining(
        mode === "focus"
          ? newConfig.focusDuration
          : mode === "shortBreak"
          ? newConfig.shortBreakDuration
          : newConfig.longBreakDuration
      );
      setTotalTime(
        mode === "focus"
          ? newConfig.focusDuration
          : mode === "shortBreak"
          ? newConfig.shortBreakDuration
          : newConfig.longBreakDuration
      );
    }
  };

  const progress =
    totalTime > 0 ? ((totalTime - timeRemaining) / totalTime) * 100 : 0;
  const timePercentage =
    totalTime > 0 ? (timeRemaining / totalTime) * 100 : 100;

  const themeStyle = COLOR_THEMES[colorTheme];

  return (
    <div className="min-h-screen flex flex-col" style={themeStyle}>
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Timer className="w-5 h-5 text-primary" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            Focus Flow
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowStats(!showStats)}
            className="p-2.5 rounded-lg hover:bg-secondary transition-colors"
            aria-label="View statistics"
          >
            <BarChart3 className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2.5 rounded-lg hover:bg-secondary transition-colors"
            aria-label="Settings"
          >
            <Settings className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        {/* Mode Selector */}
        <div className="flex items-center gap-2 p-1 bg-secondary/50 rounded-full mb-12">
          {(["focus", "shortBreak", "longBreak"] as TimerMode[]).map((m) => (
            <button
              key={m}
              onClick={() => state === "idle" && switchMode(m)}
              disabled={state !== "idle"}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                mode === m
                  ? "bg-primary text-primary-foreground shadow-lg"
                  : "text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
              }`}
            >
              {m === "focus"
                ? "Focus"
                : m === "shortBreak"
                ? "Short Break"
                : "Long Break"}
            </button>
          ))}
        </div>

        {/* Timer Display */}
        <TimerDisplay
          timeRemaining={timeRemaining}
          totalTime={totalTime}
          progress={progress}
          timePercentage={timePercentage}
          mode={mode}
          state={state}
        />

        {/* Timer Controls */}
        <TimerControls
          state={state}
          onStart={handleStart}
          onPause={handlePause}
          onResume={handleResume}
          onReset={handleReset}
          onSkip={handleSkip}
        />

        {/* Session Counter */}
        <div className="mt-12 flex items-center gap-3">
          <span className="text-sm text-muted-foreground">
            Sessions completed:
          </span>
          <div className="flex gap-1.5">
            {Array.from({ length: config.sessionsUntilLongBreak }).map(
              (_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full transition-all duration-500 ${
                    i < sessionsCompleted % config.sessionsUntilLongBreak ||
                    (sessionsCompleted > 0 &&
                      sessionsCompleted % config.sessionsUntilLongBreak === 0 &&
                      i < config.sessionsUntilLongBreak)
                      ? "bg-primary scale-110"
                      : "bg-secondary"
                  }`}
                />
              )
            )}
          </div>
          <span className="text-sm font-semibold text-primary">
            {sessionsCompleted}
          </span>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <TimerSettings
          config={config}
          onConfigChange={handleConfigChange}
          onClose={() => setShowSettings(false)}
          colorTheme={colorTheme}
          onColorThemeChange={setColorTheme}
        />
      )}

      {/* Stats Panel */}
      {showStats && (
        <SessionStats sessions={sessions} onClose={() => setShowStats(false)} />
      )}
    </div>
  );
}
