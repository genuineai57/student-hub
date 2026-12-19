import React, { useState, useMemo } from 'react';
import {
  Check,
  Pencil,
  Trash2,
  Plus,
  Search,
  X,
  ClipboardList,
} from 'lucide-react';
import { COURSE_OPTIONS } from '../data/sampleData';
import { Task, TaskPriority } from '../types/studentHub';

interface TaskManagerProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  initialFilter?: 'all' | 'pending' | 'completed';
  compact?: boolean;
  onViewAll?: () => void;
  externalCreateTrigger?: number;
}

const PRIORITY_LABELS: Record<TaskPriority, { label: string; className: string }> = {
  high: {
    label: 'High priority',
    className: 'text-rose-600 dark:text-rose-400',
  },
  medium: {
    label: 'Medium priority',
    className: 'text-amber-600 dark:text-amber-400',
  },
  low: {
    label: 'Low priority',
    className: 'text-slate-500 dark:text-slate-400',
  },
};

export function TaskManager({
  tasks,
  onAddTask,
  onUpdateTask,
  onToggleTask,
  onDeleteTask,
  initialFilter = 'all',
  compact = false,
  onViewAll,
}: TaskManagerProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>(initialFilter);
  const [courseFilter, setCourseFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState(COURSE_OPTIONS[0]);
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [estimatedMinutes, setEstimatedMinutes] = useState(45);
  const [notes, setNotes] = useState('');

  const showToast = (msg: string) => {
    setFeedbackMessage(msg);
    window.setTimeout(() => {
      setFeedbackMessage((current) => (current === msg ? null : current));
    }, 2600);
  };

  const openCreateForm = () => {
    setEditingTask(null);
    setTitle('');
    setCourse(COURSE_OPTIONS[0]);
    setDueDate(new Date().toISOString().split('T')[0]);
    setPriority('medium');
    setEstimatedMinutes(45);
    setNotes('');
    setIsFormOpen(true);
  };

  const openEditForm = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setCourse(task.course);
    setDueDate(task.dueDate);
    setPriority(task.priority);
    setEstimatedMinutes(task.estimatedMinutes);
    setNotes(task.notes ?? '');
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    if (editingTask) {
      onUpdateTask(editingTask.id, {
        title: trimmedTitle,
        course,
        dueDate,
        priority,
        estimatedMinutes: Number(estimatedMinutes) || 30,
        notes: notes.trim() || undefined,
      });
      showToast('Task updated.');
    } else {
      onAddTask({
        title: trimmedTitle,
        course,
        dueDate,
        priority,
        estimatedMinutes: Number(estimatedMinutes) || 30,
        notes: notes.trim() || undefined,
        isSample: false,
      });
      showToast('Task added to your list.');
    }
    setIsFormOpen(false);
    setEditingTask(null);
  };

  const availableCourses = useMemo(() => {
    const set = new Set<string>(tasks.map((t) => t.course));
    return Array.from(set).sort();
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const priorityRank: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };

    return tasks
      .filter((task) => {
        if (statusFilter === 'pending' && task.completed) return false;
        if (statusFilter === 'completed' && !task.completed) return false;
        if (courseFilter !== 'all' && task.course !== courseFilter) return false;
        if (
          query &&
          !task.title.toLowerCase().includes(query) &&
          !task.course.toLowerCase().includes(query) &&
          !(task.notes ?? '').toLowerCase().includes(query)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        return priorityRank[a.priority] - priorityRank[b.priority];
      });
  }, [tasks, statusFilter, courseFilter, searchQuery]);

  const displayedTasks = compact ? filteredTasks.slice(0, 5) : filteredTasks;

  const formatDueDate = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    if (dateStr === today) return 'Due today';
    const date = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(date.getTime())) return dateStr;
    return `Due ${new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date)}`;
  };

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0F1A2E] p-5 sm:p-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800/80">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            {compact ? 'Priority Tasks' : 'All Tasks'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {tasks.length === 0
              ? 'No tasks added yet.'
              : `${tasks.filter((t) => !t.completed).length} pending · ${tasks.filter((t) => t.completed).length} completed`}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {feedbackMessage && (
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {feedbackMessage}
            </span>
          )}
          {compact && onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="rounded-lg border border-slate-200 dark:border-slate-700/80 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Open Full List
            </button>
          )}
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 px-3.5 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 py-4">
        {/* Segmented Status Filter */}
        <div
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#09111E] p-1 self-start"
          role="group"
          aria-label="Filter tasks by completion status"
        >
          {(['all', 'pending', 'completed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === status
                  ? 'bg-white dark:bg-[#162642] text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {!compact && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 md:justify-end">
            {/* Search Input */}
            <div className="relative flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search assignments or notes..."
                aria-label="Search tasks"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#09111E] pl-9 pr-8 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Course Filter */}
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              aria-label="Filter by course"
              className="rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#09111E] px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
            >
              <option value="all">All Courses</option>
              {availableCourses.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Add / Edit Inline Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="mb-5 rounded-xl border border-orange-500/40 bg-slate-50 dark:bg-[#09111E] p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
              {editingTask ? 'Edit Task' : 'Create New Task'}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Close task form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Task Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Complete Algorithms Lab 4"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1A2E] px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Course / Subject
              </label>
              <select
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1A2E] px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              >
                {COURSE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Due Date
                </label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1A2E] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1A2E] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Estimated Time (minutes)
              </label>
              <input
                type="number"
                min={5}
                max={480}
                step={5}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1A2E] px-3.5 py-2 text-sm font-mono-nums text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Notes (optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Chapter pages, rubric reminders..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1A2E] px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-orange-500 hover:bg-orange-600 px-4 py-2 text-xs font-medium text-white transition-colors"
            >
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      )}

      {/* Task List or Empty State */}
      {displayedTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 mb-3">
            <ClipboardList className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {tasks.length === 0 ? 'Your task list is empty' : 'No matching tasks found'}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            {tasks.length === 0
              ? 'Add an assignment, lab report, or exam study goal to start tracking your semester progress.'
              : 'Try adjusting your status filter, course filter, or search text.'}
          </p>
          <div className="mt-4 flex items-center gap-2.5">
            {tasks.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setCourseFilter('all');
                  setSearchQuery('');
                }}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Clear Filters
              </button>
            )}
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 px-4 py-2 text-xs font-medium text-white transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Task</span>
            </button>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {displayedTasks.map((task) => {
            const prioMeta = PRIORITY_LABELS[task.priority];
            return (
              <li
                key={task.id}
                className="group flex items-start justify-between gap-4 py-3.5 first:pt-1 last:pb-1 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={task.completed ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                      task.completed
                        ? 'border-orange-500 bg-orange-500 text-white'
                        : 'border-slate-300 dark:border-slate-600 hover:border-orange-500 dark:hover:border-orange-400'
                    }`}
                  >
                    {task.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium leading-snug transition-colors ${
                        task.completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </p>

                    {/* Clean unboxed inline metadata with typographic separators */}
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {task.course}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-nums">{formatDueDate(task.dueDate)}</span>
                      <span aria-hidden="true">·</span>
                      <span className={prioMeta.className}>{prioMeta.label}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-nums">{task.estimatedMinutes} min</span>
                      {task.isSample && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-orange-600/90 dark:text-orange-400/90">Sample</span>
                        </>
                      )}
                    </div>

                    {task.notes && !compact && (
                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {task.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditForm(task)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                    aria-label={`Edit "${task.title}"`}
                    title="Edit task"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteTask(task.id);
                      showToast('Task deleted.');
                    }}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                    aria-label={`Delete "${task.title}"`}
                    title="Delete task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
