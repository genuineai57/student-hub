import { CheckCircle2, Clock3, ListTodo, TrendingUp } from 'lucide-react';

interface SummaryCardsProps {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  completionRate: number;
  onCardClick?: (filter: 'all' | 'completed' | 'pending') => void;
}

export function SummaryCards({
  totalTasks,
  completedTasks,
  pendingTasks,
  completionRate,
  onCardClick,
}: SummaryCardsProps) {
  const cards = [
    {
      label: 'Total Tasks',
      value: totalTasks,
      detail: 'Across all courses',
      icon: ListTodo,
      filter: 'all' as const,
      accent: 'text-slate-700 dark:text-slate-200',
    },
    {
      label: 'Completed Tasks',
      value: completedTasks,
      detail: 'Checked off & done',
      icon: CheckCircle2,
      filter: 'completed' as const,
      accent: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Pending Tasks',
      value: pendingTasks,
      detail: 'Remaining in queue',
      icon: Clock3,
      filter: 'pending' as const,
      accent: 'text-orange-600 dark:text-orange-400',
    },
    {
      label: 'Completion Rate',
      value: `${completionRate}%`,
      detail: `${completedTasks} of ${totalTasks} finished`,
      icon: TrendingUp,
      filter: 'all' as const,
      accent: 'text-orange-600 dark:text-orange-400',
    },
  ];

  return (
    <section aria-label="Task summary metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.label}
            type="button"
            onClick={() => onCardClick?.(card.filter)}
            className="group text-left rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0F1A2E] p-5 hover:border-orange-500/40 dark:hover:border-orange-500/40 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {card.label}
              </span>
              <Icon className={`h-4 w-4 shrink-0 ${card.accent}`} aria-hidden="true" />
            </div>

            <div className="font-mono-nums text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              {card.value}
            </div>

            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {card.detail}
            </p>

            {card.label === 'Completion Rate' && (
              <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-orange-500 transition-all duration-300"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            )}
          </button>
        );
      })}
    </section>
  );
}
