"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { TimerMode, TimerState } from "./time-tracker";

interface TimerDisplayProps {
  timeRemaining: number;
  totalTime: number;
  progress: number;
  timePercentage: number;
  mode: TimerMode;
  state: TimerState;
}

export function TimerDisplay({
  timeRemaining,
  totalTime,
  progress,
  timePercentage,
  mode,
  state,
}: TimerDisplayProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  // Determine color based on time remaining percentage
  const getColorClass = () => {
    if (mode !== "focus") return "text-primary";
    if (timePercentage > 50) return "text-timer-safe";
    if (timePercentage > 20) return "text-timer-warning";
    return "text-timer-urgent";
  };

  const getStrokeColor = () => {
    if (mode !== "focus") return "stroke-primary";
    if (timePercentage > 50) return "stroke-timer-safe";
    if (timePercentage > 20) return "stroke-timer-warning";
    return "stroke-timer-urgent";
  };

  const getGlowColor = () => {
    if (mode !== "focus")
      return "color-mix(in oklch, var(--primary, oklch(0.62 0.12 230)) 55%, transparent)";
    if (timePercentage > 50)
      return "color-mix(in oklch, var(--timer-safe, oklch(0.62 0.12 230)) 55%, transparent)";
    if (timePercentage > 20)
      return "color-mix(in oklch, var(--timer-warning, oklch(0.76 0.16 85)) 55%, transparent)";
    return "color-mix(in oklch, var(--timer-urgent, oklch(0.55 0.17 25)) 65%, transparent)";
  };

  // Animation intensity based on urgency
  const shouldPulse =
    mode === "focus" && timePercentage <= 20 && state === "running";
  const shouldGlow = state === "running";
  const isActive = state === "running" || state === "paused";
  const primaryTone = "var(--primary, oklch(0.62 0.12 230))";
  const accentTone = "var(--accent, oklch(0.54 0.09 260))";
  const auroraGradient = `conic-gradient(from 180deg, color-mix(in oklch, ${primaryTone} 70%, transparent), color-mix(in oklch, ${accentTone} 60%, transparent), color-mix(in oklch, ${primaryTone} 70%, transparent))`;

  const orbitDots = Array.from({ length: 6 });

  const circumference = 2 * Math.PI * 140;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  if (!mounted) return null;

  return (
    <div className="relative flex items-center justify-center">
      {/* Aurora halo and orbital sparks */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div
          className="timer-aurora"
          style={{
            background: auroraGradient,
            opacity: state === "idle" ? 0.25 : 0.6,
            animationDuration: state === "running" ? "14s" : "26s",
          }}
        />

        <div className="timer-orbit" aria-hidden>
          {orbitDots.map((_, i) => (
            <span
              key={i}
              className="timer-orbit-dot"
              style={
                {
                  animationDuration: isActive ? "18s" : "28s",
                  animationDelay: `${i * 1.1}s`,
                  opacity: 0.32 + i * 0.08,
                  transform: `rotate(${(i / orbitDots.length) * 360}deg)`,
                  color:
                    mode === "focus"
                      ? "color-mix(in oklch, var(--primary, oklch(0.62 0.12 230)) 80%, white)"
                      : "color-mix(in oklch, var(--accent, oklch(0.54 0.09 260)) 80%, white)",
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>

      {/* Outer glow effect */}
      <div
        className={`absolute w-80 h-80 rounded-full transition-all duration-1000 ${
          shouldGlow ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background: `radial-gradient(circle, ${getGlowColor()} 0%, transparent 70%)`,
        }}
      />

      {/* Progress ring container */}
      <div className={`relative ${shouldPulse ? "animate-urgent-pulse" : ""}`}>
        <svg width="320" height="320" className="transform -rotate-90">
          {/* Background ring */}
          <circle
            cx="160"
            cy="160"
            r="140"
            fill="none"
            strokeWidth="8"
            className="stroke-secondary"
          />

          {/* Progress ring */}
          <circle
            cx="160"
            cy="160"
            r="140"
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            className={`${getStrokeColor()} transition-all duration-300`}
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: strokeDashoffset,
              filter: shouldGlow
                ? `drop-shadow(0 0 10px currentColor)`
                : "none",
            }}
          />

          {/* Animated progress indicator dot */}
          {state === "running" && (
            <circle
              cx={
                160 +
                140 * Math.cos((progress / 100) * 2 * Math.PI - Math.PI / 2)
              }
              cy={
                160 +
                140 * Math.sin((progress / 100) * 2 * Math.PI - Math.PI / 2)
              }
              r="6"
              className={`${getStrokeColor().replace(
                "stroke-",
                "fill-"
              )} transition-all duration-300`}
              style={{
                filter: "drop-shadow(0 0 8px currentColor)",
              }}
            />
          )}
        </svg>

        {/* Time display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`text-7xl font-mono font-bold tracking-tight ${getColorClass()} transition-colors duration-500`}
            style={{
              textShadow: shouldGlow
                ? `0 0 30px currentColor, 0 0 60px currentColor`
                : "none",
            }}
          >
            {formatTime(timeRemaining)}
          </span>
          <span className="text-sm text-muted-foreground mt-2 uppercase tracking-widest">
            {mode === "focus"
              ? "Focus Time"
              : mode === "shortBreak"
              ? "Short Break"
              : "Long Break"}
          </span>
        </div>
      </div>

      {/* Particle effects for completed state */}
      {state === "completed" && (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-primary animate-float"
              style={{
                left: `${50 + 40 * Math.cos((i / 12) * 2 * Math.PI)}%`,
                top: `${50 + 40 * Math.sin((i / 12) * 2 * Math.PI)}%`,
                animationDelay: `${i * 0.1}s`,
                opacity: 0.6,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
