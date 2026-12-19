import { Menu, Plus, Sun, Moon } from 'lucide-react';
import { NavSection, ThemeMode } from '../types/studentHub';

interface TopBarProps {
  activeSection: NavSection;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onQuickAddTask: () => void;
}

const SECTION_META: Record<NavSection, { title: string; breadcrumb: string }> = {
  dashboard: {
    title: 'Overview',
    breadcrumb: 'STUDENT HUB / Dashboard',
  },
  tasks: {
    title: 'Task Manager',
    breadcrumb: 'STUDENT HUB / Tasks',
  },
  schedule: {
    title: 'Study Schedule',
    breadcrumb: 'STUDENT HUB / Weekly Plan',
  },
  progress: {
    title: 'Progress Tracker',
    breadcrumb: 'STUDENT HUB / Analytics',
  },
  timer: {
    title: 'Focus Timer',
    breadcrumb: 'STUDENT HUB / 25 & 5 Pomodoro',
  },
};

export function TopBar({
  activeSection,
  theme,
  onToggleTheme,
  onOpenMobileMenu,
  onQuickAddTask,
}: TopBarProps) {
  const meta = SECTION_META[activeSection];
  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 bg-[#F6F8FB]/90 dark:bg-[#09111E]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 px-4 sm:px-6 lg:px-8 py-3.5">
      {/* Left: Mobile menu trigger + Contextual Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {meta.breadcrumb} · {todayFormatted}
          </p>
          <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 truncate">
            {meta.title}
          </h1>
        </div>
      </div>

      {/* Right: Theme switch + Primary CTA */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1A2E] p-2.5 text-slate-600 dark:text-slate-300 hover:border-orange-500/50 hover:text-orange-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onQuickAddTask}
          className="inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 active:scale-[0.98] px-4 py-2 text-sm font-medium text-white transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#09111E]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Task</span>
        </button>
      </div>
    </header>
  );
}
