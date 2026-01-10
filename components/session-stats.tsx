"use client"

import { X, Clock, Target, TrendingUp, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Session } from "./time-tracker"

interface SessionStatsProps {
  sessions: Session[]
  onClose: () => void
}

export function SessionStats({ sessions, onClose }: SessionStatsProps) {
  const focusSessions = sessions.filter((s) => s.mode === "focus")
  const totalFocusTime = focusSessions.reduce((acc, s) => acc + s.duration, 0)
  const totalBreakTime = sessions.filter((s) => s.mode !== "focus").reduce((acc, s) => acc + s.duration, 0)

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    if (hours > 0) {
      return `${hours}h ${mins}m`
    }
    return `${mins}m`
  }

  const todaySessions = sessions.filter((s) => s.completedAt.toDateString() === new Date().toDateString())

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40" onClick={onClose} />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-card border-l border-border z-50 shadow-2xl animate-in slide-in-from-right duration-300">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <h2 className="text-xl font-semibold">Session Statistics</h2>
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-auto p-6">
            {sessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="p-4 rounded-full bg-secondary mb-4">
                  <Target className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">No sessions yet</h3>
                <p className="text-sm text-muted-foreground max-w-xs">
                  Start your first focus session and track your productivity here!
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Summary Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-primary/10 space-y-2">
                    <div className="flex items-center gap-2 text-primary">
                      <Target className="w-4 h-4" />
                      <span className="text-sm font-medium">Focus Sessions</span>
                    </div>
                    <div className="text-3xl font-bold">{focusSessions.length}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-accent/10 space-y-2">
                    <div className="flex items-center gap-2 text-accent">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm font-medium">Total Focus</span>
                    </div>
                    <div className="text-3xl font-bold">{formatDuration(totalFocusTime)}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-chart-4/10 space-y-2">
                    <div className="flex items-center gap-2 text-chart-4">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-sm font-medium">Break Time</span>
                    </div>
                    <div className="text-3xl font-bold">{formatDuration(totalBreakTime)}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-chart-5/10 space-y-2">
                    <div className="flex items-center gap-2 text-chart-5">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm font-medium">Today</span>
                    </div>
                    <div className="text-3xl font-bold">{todaySessions.length}</div>
                  </div>
                </div>

                {/* Recent Sessions */}
                <div className="space-y-4">
                  <h3 className="font-medium text-muted-foreground uppercase tracking-wider text-xs">
                    Recent Sessions
                  </h3>
                  <div className="space-y-2">
                    {sessions
                      .slice()
                      .reverse()
                      .slice(0, 10)
                      .map((session) => (
                        <div
                          key={session.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-secondary/50"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-2 h-2 rounded-full ${
                                session.mode === "focus"
                                  ? "bg-primary"
                                  : session.mode === "shortBreak"
                                    ? "bg-accent"
                                    : "bg-chart-4"
                              }`}
                            />
                            <span className="font-medium capitalize">
                              {session.mode === "focus"
                                ? "Focus"
                                : session.mode === "shortBreak"
                                  ? "Short Break"
                                  : "Long Break"}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>{formatDuration(session.duration)}</span>
                            <span>
                              {session.completedAt.toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
