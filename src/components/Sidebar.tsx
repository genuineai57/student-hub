import {
  LayoutDashboard,
  CheckSquare,
  CalendarClock,
  BarChart3,
  Timer,
  Sun,
  Moon,
  RotateCcw,
  Trash2,
  GraduationCap,
  X,
} from 'lucide-react';
import { NavSection, ThemeMode } from '../types/studentHub';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  pendingTaskCount: number;
  hasSampleData: boolean;
  onResetSampleData: () => void;
  onClearSampleData: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Task Manager', icon: CheckSquare },
  { id: 'schedule', label: 'Study Schedule', icon: CalendarClock },
  { id: 'progress', label: 'Progress Tracker', icon: BarChart3 },
  { id: 'timer', label: 'Focus Timer', icon: Timer },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  theme,
  onToggleTheme,
  pendingTaskCount,
  hasSampleData,
  onResetSampleData,
  onClearSampleData,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-[#0C1526] border-r border-slate-200 dark:border-slate-800/80 px-4 py-6">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 pb-6 mb-4 border-b border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-white">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
                STUDENT HUB
              </span>
              <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">
                Academic Workspace
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                  isActive
                    ? 'bg-orange-500/10 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-slate-50'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-orange-500' : 'text-slate-400 dark:text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'tasks' && pendingTaskCount > 0 && (
                  <span className="font-mono-nums text-xs font-medium text-slate-500 dark:text-slate-400">
                    {pendingTaskCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Controls: Sample Data & Theme Toggle */}
      <div className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800/80">
        <div className="px-2 space-y-2">
          <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Demonstration Data
          </p>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {hasSampleData
              ? 'Sample university courses and tasks are active. Saved automatically in localStorage.'
              : 'Viewing your custom workspace data saved in localStorage.'}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onResetSampleData}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restore Sample
            </button>
            {hasSampleData && (
              <button
                type="button"
                onClick={onClearSampleData}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700/80 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear Sample
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111E35] px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-orange-500/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          <span className="flex items-center gap-2.5 whitespace-nowrap">
            {theme === 'dark' ? (
              <Moon className="h-4 w-4 text-orange-400" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4 text-orange-500" aria-hidden="true" />
            )}
            <span>{theme === 'dark' ? 'Dark Navy Theme' : 'Light Theme'}</span>
          </span>
          <span className="text-xs font-medium text-orange-600 dark:text-orange-400">
            Switch
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop & Panel */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
