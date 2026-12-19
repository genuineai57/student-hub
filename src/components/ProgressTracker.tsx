import { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import { FocusStats, StudyBlock, Task } from '../types/studentHub';

interface ProgressTrackerProps {
  tasks: Task[];
  schedule: StudyBlock[];
  focusStats: FocusStats;
  compact?: boolean;
  onViewAll?: () => void;
}

export function ProgressTracker({
  tasks,
  schedule,
  focusStats,
  compact = false,
  onViewAll,
}: ProgressTrackerProps) {
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    const scheduleTotal = schedule.length;
    const scheduleCompleted = schedule.filter((s) => s.completed).length;
    const schedulePercentage =
      scheduleTotal === 0 ? 0 : Math.round((scheduleCompleted / scheduleTotal) * 100);

    const estimatedCompletedMinutes = tasks
      .filter((t) => t.completed)
      .reduce((acc, t) => acc + t.estimatedMinutes, 0);

    const estimatedRemainingMinutes = tasks
      .filter((t) => !t.completed)
      .reduce((acc, t) => acc + t.estimatedMinutes, 0);

    // Group by course
    const courseMap = new Map<string, { total: number; completed: number }>();
    for (const task of tasks) {
      const current = courseMap.get(task.course) ?? { total: 0, completed: 0 };
      current.total += 1;
      if (task.completed) current.completed += 1;
      courseMap.set(task.course, current);
    }

    const courses = Array.from(courseMap.entries())
      .map(([course, data]) => ({
        course,
        total: data.total,
        completed: data.completed,
        percent: Math.round((data.completed / data.total) * 100),
      }))
      .sort((a, b) => b.percent - a.percent || b.total - a.total);

    // Priority breakdown
    const priorityCounts = {
      high: tasks.filter((t) => t.priority === 'high'),
      medium: tasks.filter((t) => t.priority === 'medium'),
      low: tasks.filter((t) => t.priority === 'low'),
    };

    return {
      total,
      completed,
      percentage,
      scheduleTotal,
      scheduleCompleted,
      schedulePercentage,
      estimatedCompletedMinutes,
      estimatedRemainingMinutes,
      courses,
      priorityCounts,
    };
  }, [tasks, schedule]);

  // SVG Ring Math
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stats.percentage / 100) * circumference;

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0F1A2E] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800/80">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            Progress Tracker
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Course completion & weekly study momentum
          </p>
        </div>

        {compact && onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="rounded-lg border border-slate-200 dark:border-slate-700/80 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Detailed View
          </button>
        )}
      </div>

      {tasks.length === 0 && schedule.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center py-10 px-4 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
          <BarChart3 className="h-7 w-7 text-slate-400 mb-2.5" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            No progress data yet
          </h3>
          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
            Add tasks or study schedule blocks to see visual progress across your courses.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-6">
          {/* Top Overview: Circular Progress Ring + Key Breakdowns */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 flex items-center gap-5">
              <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
                <svg className="h-32 w-32 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="10"
                    className="text-slate-100 dark:text-slate-800"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="text-orange-500 transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono-nums text-2xl font-bold text-slate-900 dark:text-slate-50">
                    {stats.percentage}%
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Complete
                  </span>
                </div>
              </div>

              <div className="space-y-2 min-w-0">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Tasks Finished</p>
                  <p className="font-mono-nums text-lg font-semibold text-slate-900 dark:text-slate-50">
                    {stats.completed} / {stats.total}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Focus Logged</p>
                  <p className="font-mono-nums text-lg font-semibold text-orange-600 dark:text-orange-400">
                    {focusStats.totalFocusMinutes} min
                  </p>
                </div>
              </div>
            </div>

            {/* Study Velocity Metrics */}
            <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg bg-slate-50 dark:bg-[#09111E] p-4 border border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                  <span>Schedule Adherence</span>
                  <span className="font-mono-nums font-semibold text-slate-900 dark:text-slate-100">
                    {stats.schedulePercentage}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${stats.schedulePercentage}%` }}
                  />
                </div>
                <p className="mt-2 font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                  {stats.scheduleCompleted} of {stats.scheduleTotal} blocks done
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 dark:bg-[#09111E] p-4 border border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                  <span>Workload Remaining</span>
                  <span className="font-mono-nums font-semibold text-slate-900 dark:text-slate-100">
                    {(stats.estimatedRemainingMinutes / 60).toFixed(1)} hrs
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-orange-500 transition-all duration-300"
                    style={{
                      width: `${
                        stats.estimatedCompletedMinutes + stats.estimatedRemainingMinutes === 0
                          ? 0
                          : Math.round(
                              (stats.estimatedCompletedMinutes /
                                (stats.estimatedCompletedMinutes + stats.estimatedRemainingMinutes)) *
                                100
                            )
                      }%`,
                    }}
                  />
                </div>
                <p className="mt-2 font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                  {(stats.estimatedCompletedMinutes / 60).toFixed(1)} hrs completed
                </p>
              </div>
            </div>
          </div>

          {/* Course-by-Course Breakdown Bars */}
          {stats.courses.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Progress by Course
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Completed / Total
                </span>
              </div>

              <div className="space-y-3">
                {(compact ? stats.courses.slice(0, 4) : stats.courses).map((item) => (
                  <div key={item.course} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                        {item.course}
                      </span>
                      <span className="font-mono-nums text-slate-500 dark:text-slate-400 shrink-0">
                        {item.completed}/{item.total} ({item.percent}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-orange-500 transition-all duration-300"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Priority Distribution (Full View) */}
          {!compact && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                Task Priority Completion
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {(
                  [
                    { key: 'high', label: 'High Priority', barColor: 'bg-rose-500' },
                    { key: 'medium', label: 'Medium Priority', barColor: 'bg-amber-500' },
                    { key: 'low', label: 'Low Priority', barColor: 'bg-slate-400 dark:bg-slate-500' },
                  ] as const
                ).map(({ key, label, barColor }) => {
                  const list = stats.priorityCounts[key];
                  const done = list.filter((t) => t.completed).length;
                  const pct = list.length === 0 ? 0 : Math.round((done / list.length) * 100);
                  return (
                    <div
                      key={key}
                      className="rounded-lg border border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-[#09111E] p-3.5"
                    >
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {label}
                        </span>
                        <span className="font-mono-nums text-slate-500 dark:text-slate-400">
                          {done}/{list.length}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barColor} transition-all duration-300`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
