import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  Clock,
  Edit3,
  FileText,
  FolderKanban,
  Laptop,
  Lightbulb,
  Pause,
  Pin,
  Play,
  Plus,
  RotateCcw,
  Search,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { usePersonal } from '../personal/PersonalContext';
import {
  CreativeProject,
  ProjectStatus,
  StudioReadingStatus,
  TaskPriority,
  WASHI_TAPE_COLORS,
} from './CreativeInventory';
import { useCreativeStudio } from './CreativeStudioContext';

interface StudyHubProps {
  onClose: () => void;
  onOpenComputer: () => void;
  onOpenLibrary: () => void;
}

const PRIORITY_BADGE: Record<TaskPriority, string> = {
  High: 'bg-[#FFE1EC] text-[#C81E68] border-[#FF9FCB]',
  Medium: 'bg-[#FFF3D6] text-[#9A5B00] border-[#FFD166]',
  Low: 'bg-[#E6F7F0] text-[#147A55] border-[#8EEBC6]',
};

const PRIORITY_RANK: Record<TaskPriority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

const TASK_CATEGORIES = ['Study', 'Coding', 'College', 'Projects', 'Creative', 'Personal', 'Fitness'];
const NOTE_CATEGORIES = ['Study', 'CSE Notes', 'Personal', 'Ideas', 'Books', 'Journal'];
const PROJECT_CATEGORIES: CreativeProject['category'][] = [
  'Coding',
  'Study',
  'Design',
  'Art',
  'Writing',
  'Personal',
  'Other',
];

export const StudyHub: React.FC<StudyHubProps> = ({
  onClose,
  onOpenComputer,
  onOpenLibrary,
}) => {
  const { completeStudySession, pushToast } = useApartment();
  const {
    phoneReminders,
    addPhoneReminder,
    updatePhoneReminder,
    togglePhoneReminder,
    deletePhoneReminder,
    phoneEvents,
    addPhoneEvent,
    updatePhoneEvent,
    deletePhoneEvent,
    addPhoneNote,
  } = usePersonal();
  const {
    studio,
    addStudioTask,
    updateStudioTask,
    toggleStudioTask,
    deleteStudioTask,
    addSubject,
    updateSubject,
    deleteSubject,
    logSubjectStudySession,
    addProject,
    updateProject,
    cycleProjectStatus,
    deleteProject,
    addIdea,
    updateIdea,
    deleteIdea,
    addStudioNote,
    updateStudioNote,
    deleteStudioNote,
    togglePinStudioNote,
    setStudioReadingGoals,
    addReadingGoalBook,
    updateReadingGoalBook,
    deleteReadingGoalBook,
  } = useCreativeStudio();

  const [tab, setTab] = useState<'tasks' | 'subjects' | 'projects' | 'notes' | 'goals'>('tasks');
  const todayISO = useMemo(() => new Date().toISOString().slice(0, 10), []);

  // ===== 1. TASKS STATE =====
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskDueTime, setTaskDueTime] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('Medium');
  const [taskCategory, setTaskCategory] = useState('Study');
  const [taskSearch, setTaskSearch] = useState('');
  const [taskFilter, setTaskFilter] = useState<'all' | 'pending' | 'completed' | 'overdue'>('all');
  const [taskSort, setTaskSort] = useState<'newest' | 'due' | 'priority'>('newest');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // ===== 1B. REMINDERS STATE (BIDIRECTIONAL BLUE iPHONE 15 SYNC) =====
  const [remTitle, setRemTitle] = useState('');
  const [remDesc, setRemDesc] = useState('');
  const [remDate, setRemDate] = useState(todayISO);
  const [remTime, setRemTime] = useState('');
  const [remCategory, setRemCategory] = useState('Personal');
  const [editingRemId, setEditingRemId] = useState<string | null>(null);

  // ===== 2. SUBJECTS & POMODORO TIMER STATE =====
  const [subName, setSubName] = useState('');
  const [subColor, setSubColor] = useState(WASHI_TAPE_COLORS[0]);
  const [subNotes, setSubNotes] = useState('');
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [activeSubjectId, setActiveSubjectId] = useState<string>('');
  const [timerMode, setTimerMode] = useState<'focus' | 'break'>('focus');
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  // ===== 3. PROJECTS & IDEAS STATE =====
  const [projTitle, setProjTitle] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projCat, setProjCat] = useState<CreativeProject['category']>('Coding');
  const [projDeadline, setProjDeadline] = useState('');
  const [projPriority, setProjPriority] = useState<TaskPriority>('Medium');
  const [projStatus, setProjStatus] = useState<ProjectStatus>('Not Started');
  const [projProgress, setProjProgress] = useState(0);
  const [projNotes, setProjNotes] = useState('');
  const [editingProjId, setEditingProjId] = useState<string | null>(null);
  const [projSearch, setProjSearch] = useState('');
  const [projStatusFilter, setProjStatusFilter] = useState<'All' | ProjectStatus>('All');

  const [ideaText, setIdeaText] = useState('');
  const [ideaTag, setIdeaTag] = useState('Creative');
  const [ideaColor, setIdeaColor] = useState(WASHI_TAPE_COLORS[0]);
  const [editingIdeaId, setEditingIdeaId] = useState<string | null>(null);

  // ===== 4. PERSONAL NOTES STATE =====
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(
    () => studio.personalNotes[0]?.id ?? null
  );
  const [noteSearch, setNoteSearch] = useState('');
  const [noteCategoryFilter, setNoteCategoryFilter] = useState<string>('All');

  // ===== 5. READING GOALS & CALENDAR STATE =====
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookTotalPages, setBookTotalPages] = useState(250);
  const [bookPagesRead, setBookPagesRead] = useState(0);
  const [bookStatus, setBookStatus] = useState<StudioReadingStatus>('Want to Read');
  const [editingBookId, setEditingBookId] = useState<string | null>(null);

  const [calTitle, setCalTitle] = useState('');
  const [calDate, setCalDate] = useState(todayISO);
  const [calTime, setCalTime] = useState('');
  const [calDesc, setCalDesc] = useState('');
  const [editingEventId, setEditingEventId] = useState<string | null>(null);

  // Timer tick
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          if (timerMode === 'focus') {
            completeStudySession();
            if (activeSubjectId) {
              logSubjectStudySession(activeSubjectId, focusMinutes);
            }
            pushToast('⏱️', `Focus session (${focusMinutes}m) logged! Time for a ${breakMinutes}m break ♡`);
            setTimerMode('break');
            return breakMinutes * 60;
          } else {
            pushToast('✨', 'Break finished! Ready for your next focus session.');
            setTimerMode('focus');
            return focusMinutes * 60;
          }
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [
    running,
    timerMode,
    focusMinutes,
    breakMinutes,
    activeSubjectId,
    completeStudySession,
    logSubjectStudySession,
    pushToast,
  ]);

  const minsStr = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsStr = String(secondsLeft % 60).padStart(2, '0');

  // Filtered & sorted tasks
  const filteredTasks = useMemo(() => {
    const q = taskSearch.trim().toLowerCase();
    return studio.tasks
      .filter((t) => {
        if (q && !`${t.title} ${t.description} ${t.category}`.toLowerCase().includes(q)) return false;
        if (taskFilter === 'pending') return !t.done;
        if (taskFilter === 'completed') return t.done;
        if (taskFilter === 'overdue') return !t.done && Boolean(t.dueDate) && t.dueDate < todayISO;
        return true;
      })
      .sort((a, b) => {
        if (taskSort === 'priority') return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        if (taskSort === 'due') {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return a.dueDate.localeCompare(b.dueDate);
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [studio.tasks, taskSearch, taskFilter, taskSort, todayISO]);

  const completedTasksCount = studio.tasks.filter((t) => t.done).length;
  const taskCompletionPct =
    studio.tasks.length > 0 ? Math.round((completedTasksCount / studio.tasks.length) * 100) : 0;

  // Filtered projects
  const filteredProjects = useMemo(() => {
    const q = projSearch.trim().toLowerCase();
    return studio.projects.filter((p) => {
      if (projStatusFilter !== 'All' && p.status !== projStatusFilter) return false;
      if (q && !`${p.title} ${p.description} ${p.category} ${p.notes}`.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [studio.projects, projSearch, projStatusFilter]);

  // Filtered notes (pinned first, newest updated next)
  const filteredNotes = useMemo(() => {
    const q = noteSearch.trim().toLowerCase();
    return [...studio.personalNotes]
      .filter((n) => {
        if (noteCategoryFilter !== 'All' && n.category !== noteCategoryFilter) return false;
        if (q && !`${n.title} ${n.body} ${n.category}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [studio.personalNotes, noteSearch, noteCategoryFilter]);

  const selectedNote = useMemo(
    () => studio.personalNotes.find((n) => n.id === selectedNoteId) ?? null,
    [studio.personalNotes, selectedNoteId]
  );

  // Handlers
  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    if (editingTaskId) {
      updateStudioTask(editingTaskId, {
        title: taskTitle.trim(),
        description: taskDesc.trim(),
        dueDate: taskDueDate,
        dueTime: taskDueTime,
        priority: taskPriority,
        category: taskCategory,
      });
      setEditingTaskId(null);
      pushToast('✏️', 'Task updated!');
    } else {
      addStudioTask({
        title: taskTitle.trim(),
        description: taskDesc.trim(),
        dueDate: taskDueDate,
        dueTime: taskDueTime,
        priority: taskPriority,
        category: taskCategory,
      });
      pushToast('✅', 'Task added!');
    }
    setTaskTitle('');
    setTaskDesc('');
    setTaskDueDate('');
    setTaskDueTime('');
    setTaskPriority('Medium');
    setTaskCategory('Study');
  };

  const handleReminderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) return;
    if (editingRemId) {
      updatePhoneReminder(editingRemId, {
        text: remTitle.trim(),
        description: remDesc.trim(),
        dateStr: remDate,
        time: remTime,
        category: remCategory,
      });
      setEditingRemId(null);
      pushToast('📱', 'Reminder updated & synced with Blue iPhone 15!');
    } else {
      addPhoneReminder(remTitle.trim(), {
        description: remDesc.trim(),
        dateStr: remDate,
        time: remTime,
        category: remCategory,
      });
      pushToast('📱', 'Reminder added & synced with Blue iPhone 15!');
    }
    setRemTitle('');
    setRemDesc('');
    setRemTime('');
  };

  const handleSubjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) return;
    if (editingSubId) {
      updateSubject(editingSubId, {
        name: subName.trim(),
        color: subColor,
        notes: subNotes.trim(),
      });
      setEditingSubId(null);
      pushToast('📚', 'Subject updated!');
    } else {
      addSubject(subName.trim(), subColor, subNotes.trim());
      pushToast('📚', `Added subject "${subName.trim()}"!`);
    }
    setSubName('');
    setSubNotes('');
  };

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim()) return;
    const payload: Omit<CreativeProject, 'id'> = {
      title: projTitle.trim(),
      description: projDesc.trim(),
      category: projCat,
      deadline: projDeadline,
      priority: projPriority,
      status: projStatus,
      progress: projStatus === 'Completed' ? 100 : projProgress,
      notes: projNotes.trim(),
    };
    if (editingProjId) {
      updateProject(editingProjId, payload);
      setEditingProjId(null);
      pushToast('🚀', 'Project updated!');
    } else {
      addProject(payload);
      pushToast('🚀', `Added project "${payload.title}"!`);
    }
    setProjTitle('');
    setProjDesc('');
    setProjDeadline('');
    setProjPriority('Medium');
    setProjStatus('Not Started');
    setProjProgress(0);
    setProjNotes('');
  };

  const handleIdeaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaText.trim()) return;
    if (editingIdeaId) {
      updateIdea(editingIdeaId, { text: ideaText.trim(), tag: ideaTag, color: ideaColor });
      setEditingIdeaId(null);
      pushToast('💡', 'Idea updated!');
    } else {
      addIdea(ideaText.trim(), ideaTag, ideaColor);
      pushToast('💡', 'Idea saved!');
    }
    setIdeaText('');
  };

  const handleCreateNote = () => {
    const created = addStudioNote({
      title: 'Untitled Note',
      body: '',
      category: noteCategoryFilter === 'All' ? 'Study' : noteCategoryFilter,
    });
    setSelectedNoteId(created.id);
    pushToast('📝', 'Created new personal note!');
  };

  const appendNoteFormat = (snippet: string) => {
    if (!selectedNote) return;
    const sep = selectedNote.body && !selectedNote.body.endsWith('\n') ? '\n' : '';
    updateStudioNote(selectedNote.id, { body: `${selectedNote.body}${sep}${snippet}` });
  };

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle.trim()) return;
    if (editingBookId) {
      updateReadingGoalBook(editingBookId, {
        title: bookTitle.trim(),
        author: bookAuthor.trim() || 'Unknown Author',
        totalPages: bookTotalPages,
        pagesRead: bookPagesRead,
        status: bookStatus,
      });
      setEditingBookId(null);
      pushToast('📖', 'Reading entry updated!');
    } else {
      addReadingGoalBook({
        title: bookTitle.trim(),
        author: bookAuthor.trim() || 'Unknown Author',
        totalPages: bookTotalPages,
        pagesRead: bookPagesRead,
        status: bookStatus,
      });
      pushToast('📖', 'Book added to your Reading Goals!');
    }
    setBookTitle('');
    setBookAuthor('');
    setBookTotalPages(250);
    setBookPagesRead(0);
    setBookStatus('Want to Read');
  };

  const handleEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!calTitle.trim()) return;
    if (editingEventId) {
      updatePhoneEvent(editingEventId, {
        title: calTitle.trim(),
        dateStr: calDate,
        time: calTime,
        description: calDesc.trim(),
      });
      setEditingEventId(null);
      pushToast('📅', 'Calendar event updated & synced with iPhone 15!');
    } else {
      addPhoneEvent(calDate, calTitle.trim(), calTime || '09:00', {
        description: calDesc.trim(),
      });
      pushToast('📅', 'Event added & synced with Blue iPhone 15 Calendar!');
    }
    setCalTitle('');
    setCalTime('');
    setCalDesc('');
  };

  const completedBooksCount = studio.readingGoals.books.filter(
    (b) => b.status === 'Completed'
  ).length;
  const totalPagesReadAll = studio.readingGoals.books.reduce((sum, b) => sum + b.pagesRead, 0);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#F7EFFF] to-[#E6F4FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-[#303B60]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FF9FCB]/70 via-[#CDBBFF]/65 to-[#A8D8FF]/75 border-b border-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#303B60]" />
            <div>
              <h2 className="font-pixel text-xs sm:text-sm">
                CREATIVE STUDIO PRODUCTIVITY BOARD
              </h2>
              <p className="text-[11px] opacity-85">
                100% personal &amp; persistent · Bidirectionally synced with Blue iPhone 15 Reminders &amp; Calendar
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenComputer}
              className="px-3 py-1.5 rounded-xl bg-[#303B60] text-white text-[10px] font-bold flex items-center gap-1.5 hover:bg-[#3F4D7A]"
            >
              <Laptop className="w-3.5 h-3.5 text-[#A8D8FF]" /> Open Virtual PC
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/85 hover:bg-white"
              aria-label="Close Productivity Board"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 py-2.5 bg-white/85 border-b border-[#CDBBFF]/40 flex flex-wrap gap-1.5 text-xs">
          {(
            [
              ['tasks', `✅ Tasks & Reminders (${studio.tasks.length + phoneReminders.length})`],
              ['subjects', `📚 Subjects & Timer (${studio.subjects.length})`],
              ['projects', `🚀 Projects & Ideas (${studio.projects.length + studio.ideas.length})`],
              ['notes', `📝 Personal Notes (${studio.personalNotes.length})`],
              ['goals', `📖 Reading Goals & Calendar (${studio.readingGoals.books.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-1.5 rounded-xl font-bold transition ${
                tab === id
                  ? 'bg-[#FF6FAD] text-white shadow-sm'
                  : 'bg-white border border-[#D9EEFF] hover:bg-[#FFF0F7]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 text-xs space-y-4">
          {/* ==================== TAB 1: TASKS & UPCOMING REMINDERS ==================== */}
          {tab === 'tasks' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Tasks Panel */}
              <div className="lg:col-span-7 p-4 rounded-2xl bg-white border border-[#FF9FCB]/50 space-y-3 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-pixel text-[11px] text-[#FF6FAD]">TODAY&apos;S TASKS</h3>
                    <p className="text-[10px] text-[#6A739C]">
                      {completedTasksCount} of {studio.tasks.length} completed ({taskCompletionPct}%)
                    </p>
                  </div>
                  <div className="w-32 h-2 rounded-full bg-[#F1E8FA] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#FF6FAD] to-[#7CE0B8] transition-all"
                      style={{ width: `${taskCompletionPct}%` }}
                    />
                  </div>
                </div>

                {/* Add / Edit Task Form */}
                <form
                  onSubmit={handleTaskSubmit}
                  className="p-3 rounded-2xl bg-[#FFF8FC] border border-[#F1E0F4] space-y-2"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={taskTitle}
                      onChange={(e) => setTaskTitle(e.target.value)}
                      placeholder="Task title (e.g. Revise Graph Algorithms)..."
                      className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-[#CDBBFF]"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-xl bg-[#FF6FAD] hover:bg-[#F15499] text-white font-bold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> {editingTaskId ? 'Save' : 'Add'}
                    </button>
                    {editingTaskId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTaskId(null);
                          setTaskTitle('');
                          setTaskDesc('');
                          setTaskDueDate('');
                          setTaskDueTime('');
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-[#F1E8FA] font-bold"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={taskDesc}
                    onChange={(e) => setTaskDesc(e.target.value)}
                    placeholder="Optional description or notes..."
                    className="w-full px-3 py-1 rounded-xl bg-white border border-[#E6DAF6] text-[11px]"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <input
                      type="date"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                      className="px-2 py-1 rounded-xl bg-white border border-[#E6DAF6] text-[11px]"
                      title="Due date"
                    />
                    <input
                      type="time"
                      value={taskDueTime}
                      onChange={(e) => setTaskDueTime(e.target.value)}
                      className="px-2 py-1 rounded-xl bg-white border border-[#E6DAF6] text-[11px]"
                      title="Due time"
                    />
                    <select
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                      className="px-2 py-1 rounded-xl bg-white border border-[#E6DAF6] text-[11px] font-bold"
                    >
                      <option value="High">High Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="Low">Low Priority</option>
                    </select>
                    <select
                      value={taskCategory}
                      onChange={(e) => setTaskCategory(e.target.value)}
                      className="px-2 py-1 rounded-xl bg-white border border-[#E6DAF6] text-[11px] font-bold"
                    >
                      {TASK_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </form>

                {/* Search, Filter & Sort Bar */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[140px]">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8D96B8]" />
                    <input
                      type="text"
                      value={taskSearch}
                      onChange={(e) => setTaskSearch(e.target.value)}
                      placeholder="Search tasks..."
                      className="w-full pl-8 pr-2.5 py-1 rounded-xl bg-[#FFF8F5] border border-[#E6DAF6] text-[11px]"
                    />
                  </div>
                  <div className="flex gap-1">
                    {(['all', 'pending', 'completed', 'overdue'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setTaskFilter(f)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold capitalize ${
                          taskFilter === f
                            ? 'bg-[#303B60] text-white'
                            : 'bg-[#F7EFFF] text-[#54608C]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  <select
                    value={taskSort}
                    onChange={(e) => setTaskSort(e.target.value as 'newest' | 'due' | 'priority')}
                    className="px-2 py-1 rounded-lg bg-[#F7EFFF] text-[10px] font-bold"
                  >
                    <option value="newest">Sort: Newest</option>
                    <option value="due">Sort: Due Date</option>
                    <option value="priority">Sort: Priority</option>
                  </select>
                </div>

                {/* Task List */}
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {filteredTasks.length === 0 ? (
                    <div className="py-10 px-4 text-center rounded-2xl bg-[#FFF8FC] border border-dashed border-[#E6C9EC] text-[#6A739C]">
                      <p className="font-bold text-[#303B60] mb-1">
                        {studio.tasks.length === 0
                          ? 'No tasks yet. Add your first task ♡'
                          : 'No tasks match your current filter.'}
                      </p>
                      <p className="text-[11px]">
                        Your tasks save permanently and never include fake demo items.
                      </p>
                    </div>
                  ) : (
                    filteredTasks.map((t) => {
                      const isOverdue = !t.done && Boolean(t.dueDate) && t.dueDate < todayISO;
                      return (
                        <div
                          key={t.id}
                          className={`p-2.5 rounded-xl border flex items-start justify-between gap-2 ${
                            isOverdue
                              ? 'bg-[#FFF2F5] border-[#FF9FCB]'
                              : 'bg-[#FFFDF9] border-[#EFE6F7]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleStudioTask(t.id)}
                            className="flex items-start gap-2.5 text-left flex-1"
                          >
                            <span
                              className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                                t.done
                                  ? 'bg-[#7CE0B8] border-[#7CE0B8] text-white'
                                  : 'border-[#FF9FCB] bg-white'
                              }`}
                            >
                              {t.done && <Check className="w-3 h-3" />}
                            </span>
                            <div className="space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`font-bold ${
                                    t.done ? 'line-through opacity-55' : ''
                                  }`}
                                >
                                  {t.title}
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded-md border text-[9px] font-bold ${PRIORITY_BADGE[t.priority]}`}
                                >
                                  {t.priority}
                                </span>
                                <span className="px-1.5 py-0.5 rounded-md bg-[#EBF6FF] text-[#3B5998] text-[9px] font-bold">
                                  {t.category}
                                </span>
                                {isOverdue && (
                                  <span className="px-1.5 py-0.5 rounded-md bg-[#E11D48] text-white text-[9px] font-bold">
                                    Overdue
                                  </span>
                                )}
                              </div>
                              {t.description && (
                                <p className="text-[11px] text-[#6A739C]">{t.description}</p>
                              )}
                              {(t.dueDate || t.dueTime) && (
                                <p className="text-[10px] text-[#54608C] flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {t.dueDate} {t.dueTime}
                                </p>
                              )}
                            </div>
                          </button>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTaskId(t.id);
                                setTaskTitle(t.title);
                                setTaskDesc(t.description);
                                setTaskDueDate(t.dueDate);
                                setTaskDueTime(t.dueTime);
                                setTaskPriority(t.priority);
                                setTaskCategory(t.category);
                              }}
                              className="p-1.5 rounded-lg hover:bg-[#F7EFFF] text-[#6A739C]"
                              title="Edit task"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {confirmDeleteId === t.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  deleteStudioTask(t.id);
                                  setConfirmDeleteId(null);
                                  pushToast('🗑️', 'Task deleted.');
                                }}
                                className="px-2 py-1 rounded-lg bg-[#E11D48] text-white text-[10px] font-bold"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(t.id)}
                                className="p-1.5 rounded-lg hover:bg-[#FFE4EC] text-[#FF6FAD]"
                                title="Delete task"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Reminders Panel — Bidirectionally Synced with Blue iPhone 15 */}
              <div className="lg:col-span-5 p-4 rounded-2xl bg-white border border-[#A8D8FF]/70 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-pixel text-[11px] text-[#3B82C4] flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5" /> UPCOMING REMINDERS
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-[#E6F4FF] text-[#2563EB] text-[10px] font-bold flex items-center gap-1">
                    <Smartphone className="w-3 h-3" /> Blue iPhone 15 Synced
                  </span>
                </div>

                <form
                  onSubmit={handleReminderSubmit}
                  className="p-3 rounded-2xl bg-[#F4FAFF] border border-[#D4E9FF] space-y-2"
                >
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={remTitle}
                      onChange={(e) => setRemTitle(e.target.value)}
                      placeholder="Reminder title..."
                      className="flex-1 px-2.5 py-1.5 rounded-xl bg-white border border-[#A8D8FF]"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-[#4F9CF9] hover:bg-[#3B82F6] text-white font-bold"
                    >
                      {editingRemId ? 'Save' : 'Add'}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={remDesc}
                    onChange={(e) => setRemDesc(e.target.value)}
                    placeholder="Details (optional)..."
                    className="w-full px-2.5 py-1 rounded-xl bg-white border border-[#D4E9FF] text-[11px]"
                  />
                  <div className="grid grid-cols-3 gap-1.5">
                    <input
                      type="date"
                      value={remDate}
                      onChange={(e) => setRemDate(e.target.value)}
                      className="px-2 py-1 rounded-xl bg-white border border-[#D4E9FF] text-[10px]"
                    />
                    <input
                      type="time"
                      value={remTime}
                      onChange={(e) => setRemTime(e.target.value)}
                      className="px-2 py-1 rounded-xl bg-white border border-[#D4E9FF] text-[10px]"
                    />
                    <select
                      value={remCategory}
                      onChange={(e) => setRemCategory(e.target.value)}
                      className="px-2 py-1 rounded-xl bg-white border border-[#D4E9FF] text-[10px] font-bold"
                    >
                      {TASK_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </form>

                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {phoneReminders.length === 0 ? (
                    <div className="py-10 px-4 text-center rounded-2xl bg-[#F4FAFF] border border-dashed border-[#B7DBFF] text-[#54608C]">
                      <p className="font-bold text-[#303B60] mb-1">
                        Your reminders will appear here.
                      </p>
                      <p className="text-[11px]">
                        Add a reminder here or in your Blue iPhone 15 — both stay synced live!
                      </p>
                    </div>
                  ) : (
                    phoneReminders.map((r) => (
                      <div
                        key={r.id}
                        className="p-2.5 rounded-xl bg-[#F7FBFF] border border-[#D9EEFF] flex items-start justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => togglePhoneReminder(r.id)}
                          className="flex items-start gap-2 text-left flex-1"
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              r.done
                                ? 'bg-[#7CE0B8] border-[#7CE0B8] text-white'
                                : 'border-[#75BDF5] bg-white'
                            }`}
                          >
                            {r.done && <Check className="w-2.5 h-2.5" />}
                          </span>
                          <div>
                            <p className={`font-bold ${r.done ? 'line-through opacity-55' : ''}`}>
                              {r.text}
                            </p>
                            {r.description && (
                              <p className="text-[10px] text-[#6A739C]">{r.description}</p>
                            )}
                            <p className="text-[10px] text-[#54608C]">
                              {r.dateStr || ''} {r.time ? `· ${r.time}` : ''}{' '}
                              {r.category ? `· ${r.category}` : ''}
                            </p>
                          </div>
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingRemId(r.id);
                              setRemTitle(r.text);
                              setRemDesc(r.description || '');
                              setRemDate(r.dateStr || todayISO);
                              setRemTime(r.time || '');
                              setRemCategory(r.category || 'Personal');
                            }}
                            className="p-1 rounded-lg hover:bg-white text-[#6A739C]"
                            title="Edit reminder"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePhoneReminder(r.id)}
                            className="p-1 rounded-lg hover:bg-[#FFE4EC] text-[#FF6FAD]"
                            title="Delete reminder"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 2: SUBJECTS & STUDY TIMER ==================== */}
          {tab === 'subjects' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Pomodoro & Custom Study Timer */}
              <div className="lg:col-span-5 p-4 rounded-2xl bg-white border border-[#CDBBFF] space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-pixel text-[11px] text-[#7B5FD3]">POMODORO STUDY TIMER</h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      timerMode === 'focus'
                        ? 'bg-[#FFE4F0] text-[#D63384]'
                        : 'bg-[#E6F7F0] text-[#147A55]'
                    }`}
                  >
                    {timerMode === 'focus' ? 'Focus Mode' : 'Break Mode'}
                  </span>
                </div>

                {/* Preset Buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['Pomodoro 25/5', 25, 5],
                      ['Deep Focus 50/10', 50, 10],
                      ['Quick Sprint 15/3', 15, 3],
                    ] as const
                  ).map(([label, f, b]) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setRunning(false);
                        setFocusMinutes(f);
                        setBreakMinutes(b);
                        setTimerMode('focus');
                        setSecondsLeft(f * 60);
                      }}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border ${
                        focusMinutes === f && breakMinutes === b
                          ? 'bg-[#303B60] text-white border-[#303B60]'
                          : 'bg-[#FFF8F5] border-[#E6DAF6]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Custom Duration Inputs */}
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-[10px] font-bold text-[#54608C]">
                    Focus (mins)
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={focusMinutes}
                      onChange={(e) => {
                        const v = Math.max(1, Math.min(180, Number(e.target.value) || 25));
                        setFocusMinutes(v);
                        if (!running && timerMode === 'focus') setSecondsLeft(v * 60);
                      }}
                      className="mt-1 w-full px-2.5 py-1 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF]"
                    />
                  </label>
                  <label className="text-[10px] font-bold text-[#54608C]">
                    Break (mins)
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={breakMinutes}
                      onChange={(e) => {
                        const v = Math.max(1, Math.min(60, Number(e.target.value) || 5));
                        setBreakMinutes(v);
                        if (!running && timerMode === 'break') setSecondsLeft(v * 60);
                      }}
                      className="mt-1 w-full px-2.5 py-1 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF]"
                    />
                  </label>
                </div>

                {/* Subject Selector */}
                <div>
                  <label className="text-[10px] font-bold text-[#54608C] block mb-1">
                    Track Study Session Under Subject
                  </label>
                  <select
                    value={activeSubjectId}
                    onChange={(e) => setActiveSubjectId(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#CDBBFF] font-bold"
                  >
                    <option value="">General Focus Session</option>
                    {studio.subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.totalMinutes} mins logged)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Clock Face */}
                <div className="py-5 rounded-2xl bg-gradient-to-br from-[#FFF0F7] via-[#F7EFFF] to-[#E6F4FF] border border-[#CDBBFF] text-center">
                  <div className="font-pixel text-3xl sm:text-4xl text-[#303B60] tracking-wider">
                    {minsStr}:{secsStr}
                  </div>
                  <div className="mt-3 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRunning((r) => !r)}
                      className="px-4 py-2 rounded-xl bg-[#FF6FAD] hover:bg-[#F15499] text-white font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {running ? 'Pause' : 'Start'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRunning(false);
                        setSecondsLeft((timerMode === 'focus' ? focusMinutes : breakMinutes) * 60);
                      }}
                      className="px-3 py-2 rounded-xl bg-white border border-[#CDBBFF] font-bold flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset
                    </button>
                  </div>
                </div>
              </div>

              {/* Subjects CRUD */}
              <div className="lg:col-span-7 p-4 rounded-2xl bg-white border border-[#FF9FCB]/50 space-y-3 shadow-sm">
                <h3 className="font-pixel text-[11px] text-[#FF6FAD]">MY STUDY SUBJECTS</h3>

                <form
                  onSubmit={handleSubjectSubmit}
                  className="p-3 rounded-2xl bg-[#FFF8FC] border border-[#F1E0F4] space-y-2"
                >
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={subName}
                      onChange={(e) => setSubName(e.target.value)}
                      placeholder="Subject name (e.g. Data Structures & Algorithms, DBMS)..."
                      className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-white border border-[#CDBBFF]"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> {editingSubId ? 'Save' : 'Add Subject'}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={subNotes}
                    onChange={(e) => setSubNotes(e.target.value)}
                    placeholder="Syllabus notes, topics, or goals (optional)..."
                    className="w-full px-3 py-1 rounded-xl bg-white border border-[#E6DAF6] text-[11px]"
                  />
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-[#6A739C]">Color:</span>
                    {WASHI_TAPE_COLORS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setSubColor(hex)}
                        className={`w-5 h-5 rounded-full border-2 ${
                          subColor === hex ? 'border-[#303B60] scale-110' : 'border-white'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </form>

                {studio.subjects.length === 0 ? (
                  <div className="py-10 px-4 text-center rounded-2xl bg-[#FFF8FC] border border-dashed border-[#E6C9EC] text-[#6A739C]">
                    <p className="font-bold text-[#303B60] mb-1">
                      No subjects yet. Add your first subject to start tracking study sessions ♡
                    </p>
                    <p className="text-[11px]">
                      Each subject records your real Pomodoro &amp; focus session minutes automatically.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
                    {studio.subjects.map((sub) => (
                      <div
                        key={sub.id}
                        className="p-3 rounded-2xl border bg-[#FFFDF9] flex flex-col justify-between gap-2"
                        style={{ borderColor: sub.color }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-3.5 h-3.5 rounded-full shrink-0"
                              style={{ backgroundColor: sub.color }}
                            />
                            <div>
                              <h4 className="font-bold text-xs">{sub.name}</h4>
                              <p className="text-[10px] text-[#6A739C]">
                                {sub.totalMinutes} mins studied · {sub.sessions.length} sessions
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSubId(sub.id);
                                setSubName(sub.name);
                                setSubColor(sub.color);
                                setSubNotes(sub.notes);
                              }}
                              className="p-1 rounded-lg hover:bg-[#F7EFFF] text-[#6A739C]"
                              title="Edit subject"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteSubject(sub.id)}
                              className="p-1 rounded-lg hover:bg-[#FFE4EC] text-[#FF6FAD]"
                              title="Delete subject"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        {sub.notes && <p className="text-[11px] text-[#54608C]">{sub.notes}</p>}
                        <div className="flex items-center justify-between pt-1 border-t border-[#F1E8FA]">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveSubjectId(sub.id);
                              pushToast('⏱️', `Selected "${sub.name}" for timer!`);
                            }}
                            className="text-[10px] font-bold text-[#7B5FD3] hover:underline"
                          >
                            Use in Timer
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              logSubjectStudySession(sub.id, 15);
                              pushToast('📚', `Logged +15m study session for ${sub.name}!`);
                            }}
                            className="px-2 py-0.5 rounded-lg bg-[#EBF6FF] text-[#2563EB] text-[10px] font-bold"
                          >
                            +15m Log
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 3: PROJECTS & IDEAS ==================== */}
          {tab === 'projects' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Projects Tracker */}
              <div className="lg:col-span-7 p-4 rounded-2xl bg-white border border-[#CDBBFF] space-y-3 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-pixel text-[11px] text-[#7B5FD3] flex items-center gap-1.5">
                    <FolderKanban className="w-3.5 h-3.5" /> PROJECTS TRACKER
                  </h3>
                  <div className="flex gap-1">
                    {(['All', 'Not Started', 'In Progress', 'Completed'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setProjStatusFilter(st)}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                          projStatusFilter === st
                            ? 'bg-[#303B60] text-white'
                            : 'bg-[#F7EFFF] text-[#54608C]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={handleProjectSubmit}
                  className="p-3 rounded-2xl bg-[#F9F6FF] border border-[#E6DAF6] space-y-2"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                      placeholder="Project title..."
                      className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-[#CDBBFF]"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-xl bg-[#7B5FD3] text-white font-bold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> {editingProjId ? 'Save' : 'Add'}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={projDesc}
                    onChange={(e) => setProjDesc(e.target.value)}
                    placeholder="Description..."
                    className="w-full px-3 py-1 rounded-xl bg-white border border-[#E6DAF6] text-[11px]"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <select
                      value={projCat}
                      onChange={(e) => setProjCat(e.target.value as CreativeProject['category'])}
                      className="px-2 py-1 rounded-xl bg-white border border-[#E6DAF6] text-[11px] font-bold"
                    >
                      {PROJECT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={projDeadline}
                      onChange={(e) => setProjDeadline(e.target.value)}
                      className="px-2 py-1 rounded-xl bg-white border border-[#E6DAF6] text-[11px]"
                    />
                    <select
                      value={projPriority}
                      onChange={(e) => setProjPriority(e.target.value as TaskPriority)}
                      className="px-2 py-1 rounded-xl bg-white border border-[#E6DAF6] text-[11px] font-bold"
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                    <select
                      value={projStatus}
                      onChange={(e) => setProjStatus(e.target.value as ProjectStatus)}
                      className="px-2 py-1 rounded-xl bg-white border border-[#E6DAF6] text-[11px] font-bold"
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-[#54608C]">
                      Progress: {projProgress}%
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={projProgress}
                      onChange={(e) => setProjProgress(Number(e.target.value))}
                      className="flex-1 accent-[#7B5FD3]"
                    />
                  </div>
                  <input
                    type="text"
                    value={projNotes}
                    onChange={(e) => setProjNotes(e.target.value)}
                    placeholder="Milestones / tech stack / notes..."
                    className="w-full px-3 py-1 rounded-xl bg-white border border-[#E6DAF6] text-[11px]"
                  />
                </form>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8D96B8]" />
                  <input
                    type="text"
                    value={projSearch}
                    onChange={(e) => setProjSearch(e.target.value)}
                    placeholder="Search projects..."
                    className="w-full pl-8 pr-2.5 py-1 rounded-xl bg-[#FFF8F5] border border-[#E6DAF6] text-[11px]"
                  />
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {filteredProjects.length === 0 ? (
                    <div className="py-10 px-4 text-center rounded-2xl bg-[#F9F6FF] border border-dashed border-[#D6C4F4] text-[#6A739C]">
                      <p className="font-bold text-[#303B60] mb-1">
                        No projects yet. Start something amazing!
                      </p>
                      <p className="text-[11px]">
                        Track coding projects, assignments, art pieces, and deadlines cleanly.
                      </p>
                    </div>
                  ) : (
                    filteredProjects.map((p) => (
                      <div
                        key={p.id}
                        className="p-3 rounded-2xl bg-[#FFFDF9] border border-[#E6DAF6] space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h4 className="font-bold">{p.title}</h4>
                              <span className="px-1.5 py-0.5 rounded-md bg-[#EBF6FF] text-[#2563EB] text-[9px] font-bold">
                                {p.category}
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded-md border text-[9px] font-bold ${PRIORITY_BADGE[p.priority]}`}
                              >
                                {p.priority}
                              </span>
                            </div>
                            {p.description && (
                              <p className="text-[11px] text-[#54608C] mt-0.5">{p.description}</p>
                            )}
                            {p.notes && (
                              <p className="text-[10px] text-[#7A84A8] mt-0.5">Notes: {p.notes}</p>
                            )}
                            {p.deadline && (
                              <p className="text-[10px] text-[#54608C] mt-0.5">
                                Deadline: {p.deadline}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => cycleProjectStatus(p.id)}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                                p.status === 'Completed'
                                  ? 'bg-[#7CE0B8] text-[#114B36]'
                                  : p.status === 'In Progress'
                                  ? 'bg-[#FFD166] text-[#5A3A00]'
                                  : 'bg-[#F1E8FA] text-[#54608C]'
                              }`}
                            >
                              {p.status}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProjId(p.id);
                                setProjTitle(p.title);
                                setProjDesc(p.description);
                                setProjCat(p.category);
                                setProjDeadline(p.deadline);
                                setProjPriority(p.priority);
                                setProjStatus(p.status);
                                setProjProgress(p.progress);
                                setProjNotes(p.notes);
                              }}
                              className="p-1 rounded-lg hover:bg-[#F7EFFF] text-[#6A739C]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProject(p.id)}
                              className="p-1 rounded-lg hover:bg-[#FFE4EC] text-[#FF6FAD]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-full bg-[#EFE6F7] overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#7B5FD3] to-[#FF6FAD]"
                              style={{ width: `${p.progress}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-bold text-[#54608C]">
                            {p.progress}%
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Creative Ideas Board */}
              <div className="lg:col-span-5 p-4 rounded-2xl bg-white border border-[#FFD1A9] space-y-3 shadow-sm">
                <h3 className="font-pixel text-[11px] text-[#D97706] flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5" /> CREATIVE IDEAS
                </h3>

                <form onSubmit={handleIdeaSubmit} className="space-y-2">
                  <textarea
                    rows={2}
                    value={ideaText}
                    onChange={(e) => setIdeaText(e.target.value)}
                    placeholder="Capture a sudden idea, app concept, or story spark..."
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFDF7] border border-[#F8DFB4]"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={ideaTag}
                        onChange={(e) => setIdeaTag(e.target.value)}
                        placeholder="Tag"
                        className="w-24 px-2 py-1 rounded-lg bg-[#FFF8F5] border border-[#F8DFB4] text-[10px]"
                      />
                      {WASHI_TAPE_COLORS.slice(0, 5).map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setIdeaColor(hex)}
                          className={`w-4 h-4 rounded-full border ${
                            ideaColor === hex ? 'border-[#303B60] scale-110' : 'border-white'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <button
                      type="submit"
                      className="px-3 py-1 rounded-xl bg-[#F59E0B] text-white font-bold"
                    >
                      {editingIdeaId ? 'Save' : 'Save Idea'}
                    </button>
                  </div>
                </form>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {studio.ideas.length === 0 ? (
                    <div className="py-10 px-4 text-center rounded-2xl bg-[#FFFDF5] border border-dashed border-[#F8DFB4] text-[#8A6933]">
                      <p className="font-bold mb-1">No ideas saved yet ✨</p>
                      <p className="text-[11px]">Jot down your first creative spark above.</p>
                    </div>
                  ) : (
                    studio.ideas.map((idea) => (
                      <div
                        key={idea.id}
                        className="p-2.5 rounded-xl border border-[#303B60]/10 flex items-start justify-between gap-2"
                        style={{ backgroundColor: `${idea.color}40` }}
                      >
                        <div>
                          <p className="font-semibold text-[#303B60]">{idea.text}</p>
                          <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-white/80 text-[9px] font-bold">
                            #{idea.tag}
                          </span>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingIdeaId(idea.id);
                              setIdeaText(idea.text);
                              setIdeaTag(idea.tag);
                              setIdeaColor(idea.color);
                            }}
                            className="p-1 rounded hover:bg-white/60 text-[#6A739C]"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteIdea(idea.id)}
                            className="p-1 rounded hover:bg-white/60 text-[#FF6FAD]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 4: PERSONAL NOTES ==================== */}
          {tab === 'notes' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Notes List */}
              <div className="lg:col-span-4 p-4 rounded-2xl bg-white border border-[#CDBBFF] space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-pixel text-[11px] text-[#7B5FD3] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" /> NOTES ({studio.personalNotes.length})
                  </h3>
                  <button
                    type="button"
                    onClick={handleCreateNote}
                    className="px-2.5 py-1 rounded-xl bg-[#FF6FAD] text-white font-bold flex items-center gap-1 text-[10px]"
                  >
                    <Plus className="w-3 h-3" /> New Note
                  </button>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8D96B8]" />
                  <input
                    type="text"
                    value={noteSearch}
                    onChange={(e) => setNoteSearch(e.target.value)}
                    placeholder="Search notes..."
                    className="w-full pl-8 pr-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#E6DAF6] text-[11px]"
                  />
                </div>

                <div className="flex flex-wrap gap-1">
                  {(['All', ...NOTE_CATEGORIES] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNoteCategoryFilter(cat)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                        noteCategoryFilter === cat
                          ? 'bg-[#303B60] text-white'
                          : 'bg-[#F7EFFF] text-[#54608C]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
                  {filteredNotes.length === 0 ? (
                    <div className="py-8 px-3 text-center rounded-2xl bg-[#FFF8FC] border border-dashed border-[#E6C9EC] text-[#6A739C]">
                      <p className="font-bold text-[#303B60] mb-1">Your notes will live here.</p>
                      <p className="text-[10px]">Click &quot;New Note&quot; to write and autosave.</p>
                    </div>
                  ) : (
                    filteredNotes.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => setSelectedNoteId(n.id)}
                        className={`w-full text-left p-2.5 rounded-xl border transition ${
                          selectedNoteId === n.id
                            ? 'bg-[#FFF0F7] border-[#FF6FAD]'
                            : 'bg-[#FFFDF9] border-[#EFE6F7] hover:bg-[#F9F5FF]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold truncate">{n.title || 'Untitled Note'}</span>
                          {n.pinned && <Pin className="w-3 h-3 text-[#FF6FAD] shrink-0" />}
                        </div>
                        <p className="text-[10px] text-[#6A739C] truncate mt-0.5">
                          {n.body || 'Empty note...'}
                        </p>
                        <div className="flex items-center justify-between text-[9px] text-[#8D96B8] mt-1">
                          <span>{n.category}</span>
                          <span>{new Date(n.updatedAt).toLocaleDateString()}</span>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Active Note Editor (Autosaved) */}
              <div className="lg:col-span-8 p-4 rounded-2xl bg-white border border-[#FF9FCB]/50 flex flex-col gap-3 shadow-sm">
                {!selectedNote ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-16 text-center text-[#6A739C]">
                    <p className="font-bold text-sm text-[#303B60] mb-1">
                      Your notes will live here.
                    </p>
                    <p className="text-xs mb-3">
                      Create a note for lecture summaries, coding snippets, or daily reflections.
                    </p>
                    <button
                      type="button"
                      onClick={handleCreateNote}
                      className="px-4 py-2 rounded-xl bg-[#FF6FAD] text-white font-bold flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" /> Create Your First Note
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <input
                        type="text"
                        value={selectedNote.title}
                        onChange={(e) =>
                          updateStudioNote(selectedNote.id, { title: e.target.value })
                        }
                        placeholder="Note title..."
                        className="flex-1 text-sm font-bold px-3 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#E6DAF6]"
                      />
                      <select
                        value={selectedNote.category}
                        onChange={(e) =>
                          updateStudioNote(selectedNote.id, { category: e.target.value })
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-[#F7EFFF] font-bold text-[11px]"
                      >
                        {NOTE_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => togglePinStudioNote(selectedNote.id)}
                        className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] flex items-center gap-1 ${
                          selectedNote.pinned
                            ? 'bg-[#FF6FAD] text-white'
                            : 'bg-[#F7EFFF] text-[#54608C]'
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" /> {selectedNote.pinned ? 'Pinned' : 'Pin'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          addPhoneNote(
                            selectedNote.title || 'Studio Note',
                            selectedNote.body || ''
                          );
                          pushToast('📱', 'Copied note to Blue iPhone 15 Notes!');
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-[#E6F4FF] text-[#2563EB] font-bold text-[11px] flex items-center gap-1"
                      >
                        <Smartphone className="w-3.5 h-3.5" /> Sync to Phone
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteStudioNote(selectedNote.id);
                          setSelectedNoteId(null);
                          pushToast('🗑️', 'Note deleted.');
                        }}
                        className="p-1.5 rounded-xl bg-[#FFE4EC] text-[#E11D48]"
                        title="Delete note"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Formatting Toolbar */}
                    <div className="flex flex-wrap items-center gap-1.5 pb-1 border-b border-[#F1E8FA]">
                      <span className="text-[10px] font-bold text-[#6A739C] mr-1">Insert:</span>
                      <button
                        type="button"
                        onClick={() => appendNoteFormat('# Heading')}
                        className="px-2 py-0.5 rounded-lg bg-[#F7EFFF] font-bold text-[10px]"
                      >
                        H1 Heading
                      </button>
                      <button
                        type="button"
                        onClick={() => appendNoteFormat('• Bullet point')}
                        className="px-2 py-0.5 rounded-lg bg-[#F7EFFF] font-bold text-[10px]"
                      >
                        • Bullet List
                      </button>
                      <button
                        type="button"
                        onClick={() => appendNoteFormat('☐ Checklist item')}
                        className="px-2 py-0.5 rounded-lg bg-[#F7EFFF] font-bold text-[10px]"
                      >
                        ☐ Checklist
                      </button>
                      <span className="ml-auto text-[10px] text-[#7CE0B8] font-bold">
                        ✓ Autosaved
                      </span>
                    </div>

                    <textarea
                      rows={11}
                      value={selectedNote.body}
                      onChange={(e) =>
                        updateStudioNote(selectedNote.id, { body: e.target.value })
                      }
                      placeholder="Write your notes freely here..."
                      className="w-full flex-1 p-3 rounded-2xl bg-[#FFFDFB] border border-[#EFE6F7] leading-relaxed resize-none focus:outline-none focus:border-[#FF9FCB]"
                    />

                    <div className="flex items-center justify-between text-[10px] text-[#8D96B8]">
                      <span>Created: {new Date(selectedNote.createdAt).toLocaleString()}</span>
                      <span>Last modified: {new Date(selectedNote.updatedAt).toLocaleString()}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 5: READING GOALS & CALENDAR ==================== */}
          {tab === 'goals' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Reading Goals & Custom Book Progress */}
              <div className="lg:col-span-7 p-4 rounded-2xl bg-white border border-[#FF9FCB]/50 space-y-3 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-pixel text-[11px] text-[#FF6FAD] flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" /> READING GOALS
                    </h3>
                    <p className="text-[10px] text-[#6A739C]">
                      {completedBooksCount} books completed · {totalPagesReadAll} pages read
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenLibrary}
                    className="px-2.5 py-1 rounded-xl bg-[#F7EFFF] text-[#6A4C93] font-bold text-[10px]"
                  >
                    Open Personal Library →
                  </button>
                </div>

                {/* Custom Daily & Weekly Goals */}
                <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-[#FFF8FC] border border-[#F1E0F4]">
                  <label className="text-[10px] font-bold text-[#54608C]">
                    Daily Pages Goal
                    <input
                      type="number"
                      min={0}
                      max={1000}
                      value={studio.readingGoals.dailyPagesGoal}
                      onChange={(e) =>
                        setStudioReadingGoals({ dailyPagesGoal: Number(e.target.value) || 0 })
                      }
                      className="mt-1 w-full px-2.5 py-1 rounded-xl bg-white border border-[#CDBBFF]"
                    />
                  </label>
                  <label className="text-[10px] font-bold text-[#54608C]">
                    Weekly Books Goal
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={studio.readingGoals.weeklyBooksGoal}
                      onChange={(e) =>
                        setStudioReadingGoals({ weeklyBooksGoal: Number(e.target.value) || 0 })
                      }
                      className="mt-1 w-full px-2.5 py-1 rounded-xl bg-white border border-[#CDBBFF]"
                    />
                  </label>
                </div>

                {/* Add / Edit Reading Book */}
                <form
                  onSubmit={handleBookSubmit}
                  className="p-3 rounded-2xl bg-[#FFFDF9] border border-[#EFE6F7] space-y-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={bookTitle}
                      onChange={(e) => setBookTitle(e.target.value)}
                      placeholder="Book title..."
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-[#CDBBFF]"
                    />
                    <input
                      type="text"
                      value={bookAuthor}
                      onChange={(e) => setBookAuthor(e.target.value)}
                      placeholder="Author..."
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-[#CDBBFF]"
                    />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end">
                    <label className="text-[10px] font-bold text-[#54608C]">
                      Pages Read
                      <input
                        type="number"
                        min={0}
                        value={bookPagesRead}
                        onChange={(e) => setBookPagesRead(Number(e.target.value) || 0)}
                        className="mt-0.5 w-full px-2 py-1 rounded-xl bg-white border border-[#E6DAF6]"
                      />
                    </label>
                    <label className="text-[10px] font-bold text-[#54608C]">
                      Total Pages
                      <input
                        type="number"
                        min={1}
                        value={bookTotalPages}
                        onChange={(e) => setBookTotalPages(Math.max(1, Number(e.target.value) || 1))}
                        className="mt-0.5 w-full px-2 py-1 rounded-xl bg-white border border-[#E6DAF6]"
                      />
                    </label>
                    <select
                      value={bookStatus}
                      onChange={(e) => setBookStatus(e.target.value as StudioReadingStatus)}
                      className="px-2 py-1.5 rounded-xl bg-white border border-[#E6DAF6] text-[10px] font-bold"
                    >
                      <option value="Want to Read">Want to Read</option>
                      <option value="Currently Reading">Currently Reading</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold"
                    >
                      {editingBookId ? 'Save' : '+ Add Book'}
                    </button>
                  </div>
                </form>

                {/* Reading Books List */}
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {studio.readingGoals.books.length === 0 ? (
                    <div className="py-8 px-4 text-center rounded-2xl bg-[#FFF8FC] border border-dashed border-[#E6C9EC] text-[#6A739C]">
                      <p className="font-bold text-[#303B60] mb-1">
                        No reading goals yet. Add a book to get started.
                      </p>
                      <p className="text-[11px]">
                        Track pages read, completion %, and your daily &amp; weekly reading targets.
                      </p>
                    </div>
                  ) : (
                    studio.readingGoals.books.map((b) => {
                      const pct = Math.min(100, Math.round((b.pagesRead / b.totalPages) * 100));
                      return (
                        <div
                          key={b.id}
                          className="p-3 rounded-2xl bg-[#FFFDF9] border border-[#EFE6F7] space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="font-bold">{b.title}</h4>
                              <p className="text-[10px] text-[#6A739C]">
                                {b.author} · {b.status}
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  updateReadingGoalBook(b.id, { pagesRead: b.pagesRead + 10 })
                                }
                                className="px-2 py-0.5 rounded-lg bg-[#E6F4FF] text-[#2563EB] text-[10px] font-bold"
                              >
                                +10p
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingBookId(b.id);
                                  setBookTitle(b.title);
                                  setBookAuthor(b.author);
                                  setBookPagesRead(b.pagesRead);
                                  setBookTotalPages(b.totalPages);
                                  setBookStatus(b.status);
                                }}
                                className="p-1 rounded-lg hover:bg-[#F7EFFF] text-[#6A739C]"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteReadingGoalBook(b.id)}
                                className="p-1 rounded-lg hover:bg-[#FFE4EC] text-[#FF6FAD]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 rounded-full bg-[#F1E8FA] overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-[#FF6FAD] to-[#7CE0B8]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-bold text-[#54608C]">
                              {b.pagesRead}/{b.totalPages}p ({pct}%)
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Calendar Events — Synced with Blue iPhone 15 */}
              <div className="lg:col-span-5 p-4 rounded-2xl bg-white border border-[#A8D8FF]/70 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-pixel text-[11px] text-[#3B82C4] flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5" /> STUDIO CALENDAR
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-[#E6F4FF] text-[#2563EB] text-[10px] font-bold">
                    Synced with iPhone 15
                  </span>
                </div>

                <form
                  onSubmit={handleEventSubmit}
                  className="p-3 rounded-2xl bg-[#F4FAFF] border border-[#D4E9FF] space-y-2"
                >
                  <input
                    type="text"
                    value={calTitle}
                    onChange={(e) => setCalTitle(e.target.value)}
                    placeholder="Event title (exam, deadline, study date)..."
                    className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-[#A8D8FF]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={calDate}
                      onChange={(e) => setCalDate(e.target.value)}
                      className="px-2 py-1 rounded-xl bg-white border border-[#D4E9FF] text-[11px]"
                    />
                    <input
                      type="time"
                      value={calTime}
                      onChange={(e) => setCalTime(e.target.value)}
                      className="px-2 py-1 rounded-xl bg-white border border-[#D4E9FF] text-[11px]"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={calDesc}
                      onChange={(e) => setCalDesc(e.target.value)}
                      placeholder="Notes (optional)..."
                      className="flex-1 px-2.5 py-1 rounded-xl bg-white border border-[#D4E9FF] text-[11px]"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1 rounded-xl bg-[#4F9CF9] text-white font-bold"
                    >
                      {editingEventId ? 'Save' : 'Add'}
                    </button>
                  </div>
                </form>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {phoneEvents.length === 0 ? (
                    <div className="py-10 px-4 text-center rounded-2xl bg-[#F4FAFF] border border-dashed border-[#B7DBFF] text-[#54608C]">
                      <p className="font-bold text-[#303B60] mb-1">No events scheduled yet.</p>
                      <p className="text-[11px]">
                        Add upcoming exams, deadlines, or study plans above.
                      </p>
                    </div>
                  ) : (
                    phoneEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-2.5 rounded-xl bg-[#F7FBFF] border border-[#D9EEFF] flex items-start justify-between gap-2"
                      >
                        <div>
                          <p className="font-bold">{ev.title}</p>
                          <p className="text-[10px] text-[#3B82C4] font-semibold">
                            {ev.dateStr} {ev.time ? `· ${ev.time}` : ''}
                          </p>
                          {ev.description && (
                            <p className="text-[10px] text-[#6A739C] mt-0.5">{ev.description}</p>
                          )}
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEventId(ev.id);
                              setCalTitle(ev.title);
                              setCalDate(ev.dateStr);
                              setCalTime(ev.time || '');
                              setCalDesc(ev.description || '');
                            }}
                            className="p-1 rounded-lg hover:bg-white text-[#6A739C]"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePhoneEvent(ev.id)}
                            className="p-1 rounded-lg hover:bg-[#FFE4EC] text-[#FF6FAD]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
