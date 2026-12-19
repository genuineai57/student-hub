import React, { useState, useMemo } from 'react';
import { CalendarDays, Check, Plus, Trash2, X, Pencil } from 'lucide-react';
import { COURSE_OPTIONS, DAYS_OF_WEEK } from '../data/sampleData';
import { DayOfWeek, StudyBlock, StudyCategory } from '../types/studentHub';

interface StudyScheduleProps {
  schedule: StudyBlock[];
  onAddBlock: (block: Omit<StudyBlock, 'id' | 'completed'>) => void;
  onUpdateBlock: (id: string, updates: Partial<StudyBlock>) => void;
  onToggleBlock: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  compact?: boolean;
  onViewAll?: () => void;
}

const CATEGORIES: StudyCategory[] = ['Lecture', 'Deep Study', 'Lab & Practice', 'Review', 'Break'];

function getTodayDayName(): DayOfWeek {
  const index = new Date().getDay(); // 0 = Sun, 1 = Mon...
  const map: DayOfWeek[] = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  return map[index] ?? 'Monday';
}

function getDurationMinutes(start: string, end: string): number {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return 0;
  return Math.max(0, eh * 60 + em - (sh * 60 + sm));
}

export function StudySchedule({
  schedule,
  onAddBlock,
  onUpdateBlock,
  onToggleBlock,
  onDeleteBlock,
  compact = false,
  onViewAll,
}: StudyScheduleProps) {
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(() => getTodayDayName());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<StudyBlock | null>(null);

  // Form fields
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState(COURSE_OPTIONS[0]);
  const [category, setCategory] = useState<StudyCategory>('Deep Study');
  const [startTime, setStartTime] = useState('14:00');
  const [endTime, setEndTime] = useState('15:30');
  const [location, setLocation] = useState('Main Library');

  const dayBlocks = useMemo(() => {
    return schedule
      .filter((block) => block.day === selectedDay)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [schedule, selectedDay]);

  const totalMinutesForDay = useMemo(() => {
    return dayBlocks.reduce(
      (sum, b) => sum + getDurationMinutes(b.startTime, b.endTime),
      0
    );
  }, [dayBlocks]);

  const openAddForm = () => {
    setEditingBlock(null);
    setTitle('');
    setCourse(COURSE_OPTIONS[0]);
    setCategory('Deep Study');
    setStartTime('14:00');
    setEndTime('15:30');
    setLocation('Main Library');
    setIsFormOpen(true);
  };

  const openEditForm = (block: StudyBlock) => {
    setEditingBlock(block);
    setTitle(block.title);
    setCourse(block.course);
    setCategory(block.category);
    setStartTime(block.startTime);
    setEndTime(block.endTime);
    setLocation(block.location);
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    if (editingBlock) {
      onUpdateBlock(editingBlock.id, {
        title: trimmed,
        course,
        category,
        startTime,
        endTime,
        location: location.trim() || 'Study Desk',
      });
    } else {
      onAddBlock({
        day: selectedDay,
        title: trimmed,
        course,
        category,
        startTime,
        endTime,
        location: location.trim() || 'Study Desk',
        isSample: false,
      });
    }
    setIsFormOpen(false);
    setEditingBlock(null);
  };

  const hoursText = `${(totalMinutesForDay / 60).toFixed(1)} hrs scheduled`;

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0F1A2E] p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800/80">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            Study Schedule
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {selectedDay} · <span className="font-mono-nums">{hoursText}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {compact && onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="rounded-lg border border-slate-200 dark:border-slate-700/80 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Full Week
            </button>
          )}
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 px-3.5 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Session</span>
          </button>
        </div>
      </div>

      {/* Day Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto py-3.5 border-b border-slate-100 dark:border-slate-800/70">
        {DAYS_OF_WEEK.map((day) => {
          const isSelected = day === selectedDay;
          const count = schedule.filter((b) => b.day === day).length;
          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'bg-orange-500 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {day.slice(0, 3)}
              {count > 0 && (
                <span
                  className={`ml-1.5 font-mono-nums ${
                    isSelected ? 'text-orange-100' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Add / Edit Session Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="my-4 rounded-xl border border-orange-500/40 bg-slate-50 dark:bg-[#09111E] p-4 space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
              {editingBlock ? `Edit ${selectedDay} Session` : `Add Session for ${selectedDay}`}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Close schedule form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Activity / Topic
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Practice Exam Questions"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1A2E] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Course
              </label>
              <select
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1A2E] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
              >
                {COURSE_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Activity Type
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as StudyCategory)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1A2E] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Start Time
                </label>
                <input
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1A2E] px-2.5 py-2 text-sm font-mono-nums text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  End Time
                </label>
                <input
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1A2E] px-2.5 py-2 text-sm font-mono-nums text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Library Room 302"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1A2E] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-orange-500 hover:bg-orange-600 px-4 py-1.5 text-xs font-medium text-white transition-colors"
            >
              {editingBlock ? 'Save Session' : 'Add Session'}
            </button>
          </div>
        </form>
      )}

      {/* Timeline List or Empty State */}
      {dayBlocks.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center py-10 px-4 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
          <CalendarDays className="h-7 w-7 text-slate-400 mb-2.5" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            No sessions scheduled for {selectedDay}
          </h3>
          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
            Plan a study block, lecture review, or lab prep session to keep your week structured.
          </p>
          <button
            type="button"
            onClick={openAddForm}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 px-3.5 py-2 text-xs font-medium text-white transition-colors"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Schedule Study Block</span>
          </button>
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800/70">
          {dayBlocks.map((block) => (
            <li
              key={block.id}
              className="flex items-start justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onToggleBlock(block.id)}
                  aria-label={block.completed ? `Mark "${block.title}" incomplete` : `Mark "${block.title}" complete`}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    block.completed
                      ? 'border-orange-500 bg-orange-500 text-white'
                      : 'border-slate-300 dark:border-slate-600 hover:border-orange-500'
                  }`}
                >
                  {block.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <span className="font-mono-nums text-xs font-semibold text-orange-600 dark:text-orange-400 shrink-0">
                      {block.startTime} – {block.endTime}
                    </span>
                    <p
                      className={`text-sm font-medium ${
                        block.completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {block.title}
                    </p>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span>{block.course}</span>
                    <span aria-hidden="true">·</span>
                    <span>{block.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{block.location}</span>
                    {block.isSample && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-orange-600/90 dark:text-orange-400/90">Sample</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditForm(block)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
                  aria-label={`Edit "${block.title}"`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteBlock(block.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 transition-colors"
                  aria-label={`Delete "${block.title}"`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
