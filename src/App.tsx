import { useEffect, useMemo, useState } from 'react';
import { FocusTimer } from './components/FocusTimer';
import { ProgressTracker } from './components/ProgressTracker';
import { QuickTaskModal } from './components/QuickTaskModal';
import { Sidebar } from './components/Sidebar';
import { StudySchedule } from './components/StudySchedule';
import { SummaryCards } from './components/SummaryCards';
import { TaskManager } from './components/TaskManager';
import { TopBar } from './components/TopBar';
import {
  SAMPLE_FOCUS_STATS,
  SAMPLE_SCHEDULE,
  SAMPLE_TASKS,
} from './data/sampleData';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  FocusStats,
  NavSection,
  StudyBlock,
  Task,
  ThemeMode,
} from './types/studentHub';

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  // Persisted user preferences & data in browser localStorage
  const [theme, setTheme] = useLocalStorage<ThemeMode>('student-hub:theme', 'dark');
  const [activeSection, setActiveSection] = useLocalStorage<NavSection>(
    'student-hub:active-section',
    'dashboard'
  );
  const [tasks, setTasks] = useLocalStorage<Task[]>('student-hub:tasks', SAMPLE_TASKS);
  const [schedule, setSchedule] = useLocalStorage<StudyBlock[]>(
    'student-hub:schedule',
    SAMPLE_SCHEDULE
  );
  const [focusStats, setFocusStats] = useLocalStorage<FocusStats>(
    'student-hub:focus-stats',
    SAMPLE_FOCUS_STATS
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isQuickModalOpen, setIsQuickModalOpen] = useState(false);
  const [taskInitialFilter, setTaskInitialFilter] = useState<'all' | 'pending' | 'completed'>('all');

  // Keep <html> dark class synced with theme state
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Derived Task KPIs
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasksCount = totalTasks - completedTasks;
  const completionRate =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const pendingTaskList = useMemo(
    () => tasks.filter((t) => !t.completed),
    [tasks]
  );

  const hasSampleData = useMemo(
    () => tasks.some((t) => t.isSample) || schedule.some((s) => s.isSample),
    [tasks, schedule]
  );

  // Task CRUD Handlers
  const handleAddTask = (newTaskData: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    const newTask: Task = {
      ...newTaskData,
      id: generateId('task'),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleUpdateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, ...updates, isSample: false } : task
      )
    );
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  // Study Schedule Handlers
  const handleAddScheduleBlock = (newBlockData: Omit<StudyBlock, 'id' | 'completed'>) => {
    const newBlock: StudyBlock = {
      ...newBlockData,
      id: generateId('sched'),
      completed: false,
    };
    setSchedule((prev) => [...prev, newBlock]);
  };

  const handleUpdateScheduleBlock = (id: string, updates: Partial<StudyBlock>) => {
    setSchedule((prev) =>
      prev.map((block) =>
        block.id === id ? { ...block, ...updates, isSample: false } : block
      )
    );
  };

  const handleToggleScheduleBlock = (id: string) => {
    setSchedule((prev) =>
      prev.map((block) =>
        block.id === id ? { ...block, completed: !block.completed } : block
      )
    );
  };

  const handleDeleteScheduleBlock = (id: string) => {
    setSchedule((prev) => prev.filter((block) => block.id !== id));
  };

  // Focus Timer Handler
  const handleCompleteFocusSession = (minutes: number) => {
    const today = new Date().toISOString().split('T')[0];
    setFocusStats((prev) => ({
      completedSessions: prev.completedSessions + 1,
      totalFocusMinutes: prev.totalFocusMinutes + minutes,
      lastUpdatedDate: today,
    }));
  };

  // Sample Data Controls
  const handleResetSampleData = () => {
    setTasks(SAMPLE_TASKS);
    setSchedule(SAMPLE_SCHEDULE);
    setFocusStats(SAMPLE_FOCUS_STATS);
  };

  const handleClearSampleData = () => {
    setTasks((prev) => prev.filter((t) => !t.isSample));
    setSchedule((prev) => prev.filter((s) => !s.isSample));
  };

  const handleSummaryCardClick = (filter: 'all' | 'completed' | 'pending') => {
    setTaskInitialFilter(filter);
    setActiveSection('tasks');
  };

  return (
    <div className="min-h-screen flex bg-[#F6F8FB] text-slate-900 dark:bg-[#09111E] dark:text-slate-100 transition-colors duration-150">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        theme={theme}
        onToggleTheme={toggleTheme}
        pendingTaskCount={pendingTasksCount}
        hasSampleData={hasSampleData}
        onResetSampleData={handleResetSampleData}
        onClearSampleData={handleClearSampleData}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeSection={activeSection}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickAddTask={() => setIsQuickModalOpen(true)}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1360px] w-full mx-auto space-y-6">
          {/* Clear Sample Data Notice Banner when demo data is active */}
          {hasSampleData && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-orange-500/25 bg-orange-500/5 dark:bg-orange-500/10 px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
              <p>
                <span className="font-semibold text-orange-600 dark:text-orange-400">
                  Sample Data Mode:
                </span>{' '}
                Showing demonstration college courses, tasks, and schedule blocks. Any edits you make are saved automatically to your browser.
              </p>
              <button
                type="button"
                onClick={handleClearSampleData}
                className="self-start sm:self-center font-medium text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap shrink-0"
              >
                Clear Sample Data
              </button>
            </div>
          )}

          {activeSection === 'dashboard' && (
            <>
              <SummaryCards
                totalTasks={totalTasks}
                completedTasks={completedTasks}
                pendingTasks={pendingTasksCount}
                completionRate={completionRate}
                onCardClick={handleSummaryCardClick}
              />

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-7 space-y-6">
                  <TaskManager
                    tasks={tasks}
                    onAddTask={handleAddTask}
                    onUpdateTask={handleUpdateTask}
                    onToggleTask={handleToggleTask}
                    onDeleteTask={handleDeleteTask}
                    compact
                    onViewAll={() => {
                      setTaskInitialFilter('all');
                      setActiveSection('tasks');
                    }}
                  />

                  <ProgressTracker
                    tasks={tasks}
                    schedule={schedule}
                    focusStats={focusStats}
                    compact
                    onViewAll={() => setActiveSection('progress')}
                  />
                </div>

                <div className="xl:col-span-5 space-y-6">
                  <FocusTimer
                    pendingTasks={pendingTaskList}
                    focusStats={focusStats}
                    onCompleteFocusSession={handleCompleteFocusSession}
                    compact
                  />

                  <StudySchedule
                    schedule={schedule}
                    onAddBlock={handleAddScheduleBlock}
                    onUpdateBlock={handleUpdateScheduleBlock}
                    onToggleBlock={handleToggleScheduleBlock}
                    onDeleteBlock={handleDeleteScheduleBlock}
                    compact
                    onViewAll={() => setActiveSection('schedule')}
                  />
                </div>
              </div>
            </>
          )}

          {activeSection === 'tasks' && (
            <>
              <SummaryCards
                totalTasks={totalTasks}
                completedTasks={completedTasks}
                pendingTasks={pendingTasksCount}
                completionRate={completionRate}
              />
              <TaskManager
                key={taskInitialFilter}
                tasks={tasks}
                initialFilter={taskInitialFilter}
                onAddTask={handleAddTask}
                onUpdateTask={handleUpdateTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
              />
            </>
          )}

          {activeSection === 'schedule' && (
            <StudySchedule
              schedule={schedule}
              onAddBlock={handleAddScheduleBlock}
              onUpdateBlock={handleUpdateScheduleBlock}
              onToggleBlock={handleToggleScheduleBlock}
              onDeleteBlock={handleDeleteScheduleBlock}
            />
          )}

          {activeSection === 'progress' && (
            <>
              <SummaryCards
                totalTasks={totalTasks}
                completedTasks={completedTasks}
                pendingTasks={pendingTasksCount}
                completionRate={completionRate}
                onCardClick={handleSummaryCardClick}
              />
              <ProgressTracker
                tasks={tasks}
                schedule={schedule}
                focusStats={focusStats}
              />
            </>
          )}

          {activeSection === 'timer' && (
            <div className="max-w-xl mx-auto">
              <FocusTimer
                pendingTasks={pendingTaskList}
                focusStats={focusStats}
                onCompleteFocusSession={handleCompleteFocusSession}
              />
            </div>
          )}
        </main>
      </div>

      <QuickTaskModal
        isOpen={isQuickModalOpen}
        onClose={() => setIsQuickModalOpen(false)}
        onAddTask={handleAddTask}
      />
    </div>
  );
}
