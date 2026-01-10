"use client"

import { Play, Pause, RotateCcw, SkipForward } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { TimerState } from "./time-tracker"

interface TimerControlsProps {
  state: TimerState
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onReset: () => void
  onSkip: () => void
}

export function TimerControls({ state, onStart, onPause, onResume, onReset, onSkip }: TimerControlsProps) {
  return (
    <div className="flex items-center gap-4 mt-10">
      {/* Reset button */}
      <Button
        variant="outline"
        size="icon"
        onClick={onReset}
        disabled={state === "idle"}
        className="w-12 h-12 rounded-full border-border/50 hover:bg-secondary transition-all duration-300 disabled:opacity-30 bg-transparent"
        aria-label="Reset timer"
      >
        <RotateCcw className="w-5 h-5" />
      </Button>

      {/* Main play/pause button */}
      <Button
        size="lg"
        onClick={state === "idle" ? onStart : state === "running" ? onPause : state === "paused" ? onResume : onStart}
        className="w-20 h-20 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95"
        style={{
          boxShadow:
            state === "running"
              ? "0 0 40px rgba(140, 220, 160, 0.4), 0 10px 30px rgba(0, 0, 0, 0.3)"
              : "0 10px 30px rgba(0, 0, 0, 0.3)",
        }}
      >
        {state === "running" ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
      </Button>

      {/* Skip button */}
      <Button
        variant="outline"
        size="icon"
        onClick={onSkip}
        className="w-12 h-12 rounded-full border-border/50 hover:bg-secondary transition-all duration-300 bg-transparent"
        aria-label="Skip to next session"
      >
        <SkipForward className="w-5 h-5" />
      </Button>
    </div>
  )
}
