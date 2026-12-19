import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Volume2, VolumeX, Coffee, BookOpen } from 'lucide-react';
import { FocusStats, Task, TimerMode } from '../types/studentHub';

interface FocusTimerProps {
  pendingTasks: Task[];
  focusStats: FocusStats;
  onCompleteFocusSession: (minutes: number) => void;
  compact?: boolean;
}

const FOCUS_SECONDS = 25 * 60; // 25 minutes
const BREAK_SECONDS = 5 * 60;  // 5 minutes

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.25);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.85);
  } catch {
    // Audio playback may be blocked if user hasn't interacted yet
  }
}

export function FocusTimer({
  pendingTasks,
  focusStats,
  onCompleteFocusSession,
  compact = false,
}: FocusTimerProps) {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const onCompleteRef = useRef(onCompleteFocusSession);
  onCompleteRef.current = onCompleteFocusSession;

  const totalSeconds = mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (soundEnabled) playGentleChime();

          if (mode === 'focus') {
            onCompleteRef.current(25);
            setMode('break');
            setStatusMessage('25-minute focus session complete. Time for a 5-minute break.');
            return BREAK_SECONDS;
          } else {
            setMode('focus');
            setStatusMessage('Break complete. Ready for another 25-minute study block.');
            return FOCUS_SECONDS;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, mode, soundEnabled]);

  const switchMode = (nextMode: TimerMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft(nextMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
    setStatusMessage(null);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
    setStatusMessage(null);
  };

  const skipInterval = () => {
    const nextMode: TimerMode = mode === 'focus' ? 'break' : 'focus';
    switchMode(nextMode);
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedClock = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const progressRatio = (totalSeconds - secondsLeft) / totalSeconds;
  const radius = compact ? 64 : 88;
  const svgSize = compact ? 156 : 210;
  const center = svgSize / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const selectedTask = pendingTasks.find((t) => t.id === selectedTaskId);

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0F1A2E] p-5 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800/80">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            Focus Timer
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            25 min study · 5 min break
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSoundEnabled((prev) => !prev)}
          className="rounded-lg border border-slate-200 dark:border-slate-700/80 p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          aria-label={soundEnabled ? 'Mute timer chime' : 'Enable timer chime'}
          title={soundEnabled ? 'Sound on' : 'Sound muted'}
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="mt-4 flex justify-center">
        <div
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#09111E] p-1"
          role="group"
          aria-label="Focus timer mode"
        >
          <button
            type="button"
            onClick={() => switchMode('focus')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'focus'
                ? 'bg-orange-500 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Study · 25m</span>
          </button>
          <button
            type="button"
            onClick={() => switchMode('break')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'break'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Break · 5m</span>
          </button>
        </div>
      </div>

      {/* Circular Countdown Display */}
      <div className="my-5 flex flex-col items-center justify-center">
        <div
          className="relative flex items-center justify-center"
          style={{ width: svgSize, height: svgSize }}
        >
          <svg
            width={svgSize}
            height={svgSize}
            viewBox={`0 0 ${svgSize} ${svgSize}`}
            className="-rotate-90"
            aria-hidden="true"
          >
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth={compact ? 8 : 10}
              className="text-slate-100 dark:text-slate-800"
            />
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth={compact ? 8 : 10}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`transition-all duration-300 ${
                mode === 'focus' ? 'text-orange-500' : 'text-emerald-500'
              }`}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {mode === 'focus' ? 'Focus Session' : 'Short Break'}
            </span>
            <span
              className={`font-mono-nums font-bold tracking-tight text-slate-900 dark:text-slate-50 ${
                compact ? 'text-3xl mt-0.5' : 'text-4xl sm:text-5xl mt-1'
              }`}
            >
              {formattedClock}
            </span>
          </div>
        </div>

        {statusMessage && (
          <p className="mt-3 text-center text-xs font-medium text-orange-600 dark:text-orange-400 max-w-xs">
            {statusMessage}
          </p>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={resetTimer}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700/80 p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Reset timer"
          title="Reset timer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusMessage(null);
            setIsRunning((prev) => !prev);
          }}
          className={`inline-flex items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-medium text-white transition-colors whitespace-nowrap ${
            mode === 'focus'
              ? 'bg-orange-500 hover:bg-orange-600'
              : 'bg-emerald-600 hover:bg-emerald-700'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Start {mode === 'focus' ? 'Focus' : 'Break'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={skipInterval}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700/80 p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Switch to next interval"
          title="Skip interval"
        >
          <SkipForward className="h-4 w-4" />
        </button>
      </div>

      {/* Task Link Selector */}
      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
        <div>
          <label
            htmlFor={compact ? 'focus-task-compact' : 'focus-task-full'}
            className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
          >
            Working on task (optional)
          </label>
          <select
            id={compact ? 'focus-task-compact' : 'focus-task-full'}
            value={selectedTaskId}
            onChange={(e) => setSelectedTaskId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#09111E] px-3 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:border-orange-500 focus:outline-none"
          >
            <option value="">General deep study</option>
            {pendingTasks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title} ({t.course.split('·')[0].trim()})
              </option>
            ))}
          </select>
          {selectedTask && (
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
              Active focus: {selectedTask.title}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
          <span>Completed Focus Sessions</span>
          <span className="font-mono-nums font-semibold text-slate-900 dark:text-slate-100">
            {focusStats.completedSessions} sessions · {focusStats.totalFocusMinutes} min
          </span>
        </div>
      </div>
    </section>
  );
}
