"use client";

import { useState } from "react";
import { X, Clock, Coffee, Sofa } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import type { TimerConfig, ColorTheme } from "./time-tracker";

interface TimerSettingsProps {
  config: TimerConfig;
  onConfigChange: (config: TimerConfig) => void;
  onClose: () => void;
  colorTheme: ColorTheme;
  onColorThemeChange: (theme: ColorTheme) => void;
}

const COLOR_OPTIONS: { value: ColorTheme; label: string; swatch: string }[] = [
  { value: "blue", label: "Blue", swatch: "oklch(0.62 0.12 230)" },
  { value: "red", label: "Red", swatch: "oklch(0.6 0.24 25)" },
  { value: "green", label: "Green", swatch: "oklch(0.6 0.16 150)" },
  { value: "cyan", label: "Cyan", swatch: "oklch(0.7 0.1 200)" },
  { value: "purple", label: "Purple", swatch: "oklch(0.62 0.16 300)" },
  { value: "yellow", label: "Yellow", swatch: "oklch(0.85 0.12 95)" },
];

export function TimerSettings({
  config,
  onConfigChange,
  onClose,
  colorTheme,
  onColorThemeChange,
}: TimerSettingsProps) {
  const [localConfig, setLocalConfig] = useState(config);

  const handleSave = () => {
    onConfigChange(localConfig);
    onClose();
  };

  const formatMinutes = (seconds: number) => Math.round(seconds / 60);
  const toSeconds = (minutes: number) => minutes * 60;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-card border-l border-border z-50 shadow-2xl animate-in slide-in-from-right duration-300">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <h2 className="text-xl font-semibold">Timer Settings</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-full"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-auto p-6 space-y-8">
            {/* Theme color */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Theme Color</h3>
                  <p className="text-sm text-muted-foreground">
                    Change the main accent used across the timer
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {COLOR_OPTIONS.map(({ value, label, swatch }) => {
                  const active = value === colorTheme;
                  return (
                    <button
                      key={value}
                      onClick={() => onColorThemeChange(value)}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all hover:border-primary/60 hover:shadow-sm ${
                        active ? "border-primary shadow-lg" : "border-border"
                      }`}
                      aria-pressed={active}
                    >
                      <span
                        className="h-8 w-8 rounded-full border border-border/60 shadow-inner"
                        style={{ background: swatch }}
                        aria-hidden
                      />
                      <div>
                        <div className="font-medium leading-none">{label}</div>
                        <div className="text-xs text-muted-foreground">
                          Accent + timer glow
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Focus Duration */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Clock className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">Focus Duration</h3>
                  <p className="text-sm text-muted-foreground">
                    {formatMinutes(localConfig.focusDuration)} minutes
                  </p>
                </div>
              </div>
              <Slider
                value={[formatMinutes(localConfig.focusDuration)]}
                onValueChange={([value]) =>
                  setLocalConfig({
                    ...localConfig,
                    focusDuration: toSeconds(value),
                  })
                }
                min={5}
                max={90}
                step={5}
                className="py-2"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>5 min</span>
                <span>90 min</span>
              </div>
            </div>

            {/* Short Break Duration */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent/10">
                  <Coffee className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <h3 className="font-medium">Short Break</h3>
                  <p className="text-sm text-muted-foreground">
                    {formatMinutes(localConfig.shortBreakDuration)} minutes
                  </p>
                </div>
              </div>
              <Slider
                value={[formatMinutes(localConfig.shortBreakDuration)]}
                onValueChange={([value]) =>
                  setLocalConfig({
                    ...localConfig,
                    shortBreakDuration: toSeconds(value),
                  })
                }
                min={1}
                max={15}
                step={1}
                className="py-2"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>1 min</span>
                <span>15 min</span>
              </div>
            </div>

            {/* Long Break Duration */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-chart-4/10">
                  <Sofa className="w-4 h-4 text-chart-4" />
                </div>
                <div>
                  <h3 className="font-medium">Long Break</h3>
                  <p className="text-sm text-muted-foreground">
                    {formatMinutes(localConfig.longBreakDuration)} minutes
                  </p>
                </div>
              </div>
              <Slider
                value={[formatMinutes(localConfig.longBreakDuration)]}
                onValueChange={([value]) =>
                  setLocalConfig({
                    ...localConfig,
                    longBreakDuration: toSeconds(value),
                  })
                }
                min={5}
                max={30}
                step={5}
                className="py-2"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>5 min</span>
                <span>30 min</span>
              </div>
            </div>

            {/* Sessions until long break */}
            <div className="space-y-4">
              <div>
                <h3 className="font-medium">Sessions until Long Break</h3>
                <p className="text-sm text-muted-foreground">
                  Take a long break after {localConfig.sessionsUntilLongBreak}{" "}
                  focus sessions
                </p>
              </div>
              <div className="flex gap-2">
                {[2, 3, 4, 5, 6].map((num) => (
                  <button
                    key={num}
                    onClick={() =>
                      setLocalConfig({
                        ...localConfig,
                        sessionsUntilLongBreak: num,
                      })
                    }
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                      localConfig.sessionsUntilLongBreak === num
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            {/* Presets */}
            <div className="space-y-4">
              <h3 className="font-medium">Quick Presets</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() =>
                    setLocalConfig({
                      focusDuration: 25 * 60,
                      shortBreakDuration: 5 * 60,
                      longBreakDuration: 15 * 60,
                      sessionsUntilLongBreak: 4,
                    })
                  }
                  className="p-4 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors text-left"
                >
                  <div className="font-medium">Pomodoro</div>
                  <div className="text-sm text-muted-foreground">25/5/15</div>
                </button>
                <button
                  onClick={() =>
                    setLocalConfig({
                      focusDuration: 50 * 60,
                      shortBreakDuration: 10 * 60,
                      longBreakDuration: 30 * 60,
                      sessionsUntilLongBreak: 2,
                    })
                  }
                  className="p-4 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors text-left"
                >
                  <div className="font-medium">Deep Work</div>
                  <div className="text-sm text-muted-foreground">50/10/30</div>
                </button>
                <button
                  onClick={() =>
                    setLocalConfig({
                      focusDuration: 15 * 60,
                      shortBreakDuration: 3 * 60,
                      longBreakDuration: 10 * 60,
                      sessionsUntilLongBreak: 4,
                    })
                  }
                  className="p-4 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors text-left"
                >
                  <div className="font-medium">Quick Focus</div>
                  <div className="text-sm text-muted-foreground">15/3/10</div>
                </button>
                <button
                  onClick={() =>
                    setLocalConfig({
                      focusDuration: 90 * 60,
                      shortBreakDuration: 15 * 60,
                      longBreakDuration: 30 * 60,
                      sessionsUntilLongBreak: 2,
                    })
                  }
                  className="p-4 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors text-left"
                >
                  <div className="font-medium">Marathon</div>
                  <div className="text-sm text-muted-foreground">90/15/30</div>
                </button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-border">
            <Button onClick={handleSave} className="w-full">
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
