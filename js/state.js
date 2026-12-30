/* =========================================================================
 * STATE, CONSTANTS, DATE HELPERS & STORAGE
 * ========================================================================= */
const STORAGE_KEY = 'familyboard_v1_data';
const SCHEMA_VERSION = 3;

const STATUSES = ['To Do', 'In Progress', 'In Review', 'Done'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const WEEKDAYS_DE_SHORT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const WEEKDAYS_EN_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const MONTHS_DE = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
];

/* Colors for FamilyBoard (Jira-like profiles) */
const COLOR_PALETTE = [
  { key: 'blue',    hex: '#2563eb', soft: 'bg-blue-50 text-blue-700 border-blue-200', border: 'border-l-blue-500', avatar: 'bg-blue-600 text-white' },
  { key: 'rose',    hex: '#e11d48', soft: 'bg-rose-50 text-rose-700 border-rose-200', border: 'border-l-rose-500', avatar: 'bg-rose-500 text-white' },
  { key: 'emerald', hex: '#059669', soft: 'bg-emerald-50 text-emerald-700 border-emerald-200', border: 'border-l-emerald-500', avatar: 'bg-emerald-600 text-white' },
  { key: 'amber',   hex: '#d97706', soft: 'bg-amber-50 text-amber-700 border-amber-200', border: 'border-l-amber-500', avatar: 'bg-amber-500 text-white' },
  { key: 'violet',  hex: '#7c3aed', soft: 'bg-violet-50 text-violet-700 border-violet-200', border: 'border-l-violet-500', avatar: 'bg-violet-600 text-white' },
  { key: 'teal',    hex: '#0d9488', soft: 'bg-teal-50 text-teal-700 border-teal-200', border: 'border-l-teal-500', avatar: 'bg-teal-600 text-white' },
];

/* Pill colors matching the Google Sheets Betreuungsplan aesthetic */
const CARE_PILL_COLORS = [
  { key: 'teal',   label: 'Teal',   bg: '#2b9cb8', text: '#ffffff', softBg: '#e0f4f8', softText: '#0e6073', border: '#21839c' },
  { key: 'lime',   label: 'Green',  bg: '#b7e19c', text: '#1d4418', softBg: '#eef8e7', softText: '#265920', border: '#95c977' },
  { key: 'yellow', label: 'Yellow', bg: '#fce8a6', text: '#5c460a', softBg: '#fef8e2', softText: '#6f550d', border: '#e9cf74' },
  { key: 'blue',   label: 'Blue',   bg: '#3b82f6', text: '#ffffff', softBg: '#eff6ff', softText: '#1d4ed8', border: '#2563eb' },
  { key: 'rose',   label: 'Rose',   bg: '#f43f5e', text: '#ffffff', softBg: '#fff1f2', softText: '#be123c', border: '#e11d48' },
  { key: 'violet', label: 'Violet', bg: '#8b5cf6', text: '#ffffff', softBg: '#f5f3ff', softText: '#6d28d9', border: '#7c3aed' },
  { key: 'orange', label: 'Orange', bg: '#f59e0b', text: '#ffffff', softBg: '#fffbeb', softText: '#b45309', border: '#d97706' },
  { key: 'slate',  label: 'Slate',  bg: '#64748b', text: '#ffffff', softBg: '#f1f5f9', softText: '#334155', border: '#475569' },
];

const DEFAULT_CARE_COLUMNS = [
  { id: 'dropOff',   label: 'KiGa hinbringen', shortLabel: 'Hinbringen' },
  { id: 'pickUp',    label: 'KiGa abholen',    shortLabel: 'Abholen' },
  { id: 'afternoon', label: 'Nachmittag',      shortLabel: 'Nachmittag' },
  { id: 'bedtime',   label: 'Schlafengehen',   shortLabel: 'Schlafen' },
];

const TODO_LIST_COLORS = [
  { key: 'amber',   label: 'Amber',   bg: '#fef3c7', text: '#92400e', accent: '#f59e0b', border: '#fcd34d', ring: 'border-amber-300', badge: 'bg-amber-100 text-amber-800 border-amber-200' },
  { key: 'emerald', label: 'Emerald', bg: '#d1fae5', text: '#065f46', accent: '#10b981', border: '#6ee7b7', ring: 'border-emerald-300', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { key: 'blue',    label: 'Blue',    bg: '#dbeafe', text: '#1e40af', accent: '#3b82f6', border: '#93c5fd', ring: 'border-blue-300', badge: 'bg-blue-100 text-blue-800 border-blue-200' },
  { key: 'violet',  label: 'Violet',  bg: '#ede9fe', text: '#5b21b6', accent: '#8b5cf6', border: '#c4b5fd', ring: 'border-violet-300', badge: 'bg-violet-100 text-violet-800 border-violet-200' },
  { key: 'rose',    label: 'Rose',    bg: '#ffe4e6', text: '#9f1239', accent: '#f43f5e', border: '#fda4af', ring: 'border-rose-300', badge: 'bg-rose-100 text-rose-800 border-rose-200' },
  { key: 'teal',    label: 'Teal',    bg: '#ccfbf1', text: '#115e59', accent: '#14b8a6', border: '#5eead4', ring: 'border-teal-300', badge: 'bg-teal-100 text-teal-800 border-teal-200' },
  { key: 'slate',   label: 'Slate',   bg: '#e2e8f0', text: '#334155', accent: '#64748b', border: '#cbd5e1', ring: 'border-slate-300', badge: 'bg-slate-100 text-slate-700 border-slate-200' },
];

const TODO_LIST_ICONS = ['🧹', '🛒', '🎒', '🏠', '✅', '🚗', '💊', '📦', '🌱', '🍳', '🧺', '🎉'];

/* =========================================================================
 * LOCAL TIMEZONE-SAFE DATE HELPERS
 * ========================================================================= */
function toDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateStr(str) {
  if (!str || typeof str !== 'string') return new Date();
  const parts = str.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return new Date();
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function todayDateStr() {
  return toDateStr(new Date());
}

function offsetDate(days, baseDateStr) {
  const d = baseDateStr ? parseDateStr(baseDateStr) : new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return toDateStr(d);
}

function formatDateDE(dateStr) {
  const d = parseDateStr(dateStr);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

function formatShortDateDE(dateStr) {
  const d = parseDateStr(dateStr);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}.${mm}.`;
}

function getWeekdayShortDE(dateStr) {
  return WEEKDAYS_DE_SHORT[parseDateStr(dateStr).getDay()];
}

function isWeekendDate(dateStr) {
  const day = parseDateStr(dateStr).getDay();
  return day === 0 || day === 6;
}

function getMonthDays(year, monthIndex) {
  const days = [];
  const d = new Date(year, monthIndex, 1);
  while (d.getMonth() === monthIndex) {
    days.push(toDateStr(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

function getWeekDaysFrom(startDateStr) {
  const start = parseDateStr(startDateStr);
  const day = start.getDay(); // 0=Sun..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  const mon = new Date(start.getFullYear(), start.getMonth(), start.getDate() + diffToMon);
  const res = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
    res.push(toDateStr(cur));
  }
  return res;
}

/* =========================================================================
 * DEFAULT SEED DATA (PRESERVES ORIGINAL SCREENSHOT ENTRIES)
 * ========================================================================= */
function createDefaultCarePlan() {
  return {
    childName: 'Vincent',
    columns: DEFAULT_CARE_COLUMNS.map(c => ({ ...c })),
    people: [
      { id: 'cp_bernhard', name: 'Bernhard',   color: 'teal' },
      { id: 'cp_lisamarie', name: 'Lisa-Marie', color: 'lime' },
      { id: 'cp_sylvia',   name: 'Sylvia',     color: 'yellow' },
    ],
    // Exact December 2026 schedule imported from the existing Google Sheet screenshot
    days: {
      '2026-12-10': { dropOff: 'cp_bernhard',  pickUp: 'cp_bernhard',  afternoon: '',            bedtime: '',            notes: '' },
      '2026-12-11': { dropOff: 'cp_lisamarie', pickUp: 'cp_lisamarie', afternoon: '',            bedtime: '',            notes: '' },
      '2026-12-14': { dropOff: 'cp_lisamarie', pickUp: 'cp_lisamarie', afternoon: '',            bedtime: '',            notes: '' },
      '2026-12-15': { dropOff: 'cp_lisamarie', pickUp: 'cp_bernhard',  afternoon: 'cp_bernhard', bedtime: '',            notes: '' },
      '2026-12-16': { dropOff: 'cp_bernhard',  pickUp: 'cp_bernhard',  afternoon: 'cp_bernhard', bedtime: 'cp_bernhard', notes: '' },
      '2026-12-17': { dropOff: '',             pickUp: 'cp_sylvia',    afternoon: 'cp_sylvia',   bedtime: 'cp_sylvia',   notes: '' },
      '2026-12-18': { dropOff: 'cp_lisamarie', pickUp: '',             afternoon: '',            bedtime: '',            notes: '' },
    },
  };
}

/* =========================================================================
 * TO-DO LISTS & RECURRENCE HELPERS
 * ========================================================================= */
function normalizeRecurrence(rec) {
  if (!rec || typeof rec !== 'object' || !rec.type || rec.type === 'none') {
    return { type: 'none', interval: 1, daysOfWeek: [], mode: 'schedule' };
  }
  const type = ['daily', 'interval', 'weekly', 'monthly'].includes(rec.type) ? rec.type : 'none';
  const interval = Math.max(1, Math.min(365, parseInt(rec.interval, 10) || 1));
  const daysOfWeek = Array.isArray(rec.daysOfWeek)
    ? [...new Set(rec.daysOfWeek.map(Number).filter(n => n >= 0 && n <= 6))].sort((a, b) => a - b)
    : [];
  const mode = rec.mode === 'completion' ? 'completion' : 'schedule';
  return { type, interval, daysOfWeek, mode };
}

function getNextWeekdayDate(fromDateStr, daysOfWeek, afterToday = true) {
  const validDays = (daysOfWeek || []).filter(d => d >= 0 && d <= 6);
  if (!validDays.length) return offsetDate(7, fromDateStr);
  const start = parseDateStr(fromDateStr);
  for (let i = 1; i <= 14; i++) {
    const candidate = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    if (validDays.includes(candidate.getDay())) {
      const ds = toDateStr(candidate);
      if (!afterToday || ds > todayDateStr()) return ds;
    }
  }
  return offsetDate(7, fromDateStr);
}

function computeNextRecurrenceDate(recurrence, refDateStr = null) {
  const rec = normalizeRecurrence(recurrence);
  if (rec.type === 'none') return null;

  const today = todayDateStr();
  let base = today;
  if (rec.mode === 'schedule' && refDateStr && refDateStr >= today) {
    base = refDateStr;
  }

  if (rec.type === 'daily') {
    return offsetDate(rec.interval, base);
  }
  if (rec.type === 'interval') {
    return offsetDate(rec.interval, base);
  }
  if (rec.type === 'weekly') {
    if (rec.daysOfWeek.length > 0) {
      return getNextWeekdayDate(base, rec.daysOfWeek, true);
    }
    return offsetDate(rec.interval * 7, base);
  }
  if (rec.type === 'monthly') {
    const d = parseDateStr(base);
    const targetDay = d.getDate();
    const targetMonthIndex = d.getMonth() + rec.interval;
    const year = d.getFullYear() + Math.floor(targetMonthIndex / 12);
    const month = ((targetMonthIndex % 12) + 12) % 12;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const clampedDay = Math.min(targetDay, daysInMonth);
    return toDateStr(new Date(year, month, clampedDay));
  }
  return null;
}

function formatRecurrenceLabel(recurrence) {
  const rec = normalizeRecurrence(recurrence);
  if (rec.type === 'none') return '';
  if (rec.type === 'daily') return rec.interval === 1 ? 'Daily' : `Every ${rec.interval}d`;
  if (rec.type === 'interval') return rec.interval === 1 ? 'Daily' : `Every ${rec.interval} days`;
  if (rec.type === 'weekly') {
    if (rec.daysOfWeek.length > 0) {
      const order = [1, 2, 3, 4, 5, 6, 0]; // Mo..So
      const sorted = [...rec.daysOfWeek].sort((a, b) => order.indexOf(a) - order.indexOf(b));
      if (sorted.length === 7) return 'Daily';
      if (sorted.length === 5 && !sorted.includes(0) && !sorted.includes(6)) return 'Weekdays';
      return sorted.map(d => WEEKDAYS_DE_SHORT[d]).join(', ');
    }
    return rec.interval === 1 ? 'Weekly' : `Every ${rec.interval} wks`;
  }
  if (rec.type === 'monthly') return rec.interval === 1 ? 'Monthly' : `Every ${rec.interval} mos`;
  return '';
}

function getTodoListColor(colorKey) {
  return TODO_LIST_COLORS.find(c => c.key === colorKey) || TODO_LIST_COLORS[0];
}

function createDefaultTodoLists() {
  const today = todayDateStr();
  const nextWeekday = (targetDow) => {
    const d = parseDateStr(today);
    const cur = d.getDay();
    let diff = (targetDow - cur + 7) % 7;
    if (diff === 0) return today;
    return offsetDate(diff, today);
  };

  return [
    {
      id: 'list_cleaning',
      name: 'Household & Cleaning',
      icon: '🧹',
      color: 'amber',
      createdAt: Date.now(),
      items: [
        {
          id: 'todo_wipe_kitchen',
          title: 'Wipe kitchen counters & sink',
          notes: '',
          done: false,
          lastCompletedAt: null,
          nextDueDate: null,
          dueDate: today,
          assigneeId: '',
          priority: 'Medium',
          recurrence: { type: 'daily', interval: 1, daysOfWeek: [], mode: 'schedule' },
        },
        {
          id: 'todo_vacuum',
          title: 'Vacuum living room & hallway',
          notes: 'Remember under the sofa',
          done: false,
          lastCompletedAt: null,
          nextDueDate: null,
          dueDate: today,
          assigneeId: '',
          priority: 'High',
          recurrence: { type: 'weekly', interval: 1, daysOfWeek: [1, 4], mode: 'schedule' },
        },
        {
          id: 'todo_trash',
          title: 'Take out trash & recycling',
          notes: 'Paper & plastic bins',
          done: false,
          lastCompletedAt: null,
          nextDueDate: null,
          dueDate: nextWeekday(5),
          assigneeId: '',
          priority: 'Medium',
          recurrence: { type: 'weekly', interval: 1, daysOfWeek: [2, 5], mode: 'schedule' },
        },
        {
          id: 'todo_bathroom',
          title: 'Clean bathroom & toilet',
          notes: '',
          done: false,
          lastCompletedAt: null,
          nextDueDate: null,
          dueDate: nextWeekday(6),
          assigneeId: '',
          priority: 'Medium',
          recurrence: { type: 'weekly', interval: 1, daysOfWeek: [6], mode: 'schedule' },
        },
        {
          id: 'todo_bedsheets',
          title: 'Change bed sheets',
          notes: 'Wash at 60°C',
          done: false,
          lastCompletedAt: null,
          nextDueDate: null,
          dueDate: offsetDate(4, today),
          assigneeId: '',
          priority: 'Low',
          recurrence: { type: 'interval', interval: 14, daysOfWeek: [], mode: 'completion' },
        },
      ],
    },
    {
      id: 'list_groceries',
      name: 'Groceries',
      icon: '🛒',
      color: 'emerald',
      createdAt: Date.now() + 1,
      items: [
        {
          id: 'todo_milk',
          title: 'Milk & oat drink',
          notes: '',
          done: false,
          lastCompletedAt: null,
          nextDueDate: null,
          dueDate: today,
          assigneeId: '',
          priority: 'Medium',
          recurrence: { type: 'none', interval: 1, daysOfWeek: [], mode: 'schedule' },
        },
        {
          id: 'todo_fruit',
          title: 'Fresh fruit & veggies',
          notes: 'Bananas, apples, cucumbers',
          done: false,
          lastCompletedAt: null,
          nextDueDate: null,
          dueDate: null,
          assigneeId: '',
          priority: 'Low',
          recurrence: { type: 'none', interval: 1, daysOfWeek: [], mode: 'schedule' },
        },
        {
          id: 'todo_tabs',
          title: 'Dishwasher tabs',
          notes: '',
          done: false,
          lastCompletedAt: null,
          nextDueDate: null,
          dueDate: null,
          assigneeId: '',
          priority: 'Low',
          recurrence: { type: 'none', interval: 1, daysOfWeek: [], mode: 'schedule' },
        },
      ],
    },
    {
      id: 'list_vincent',
      name: 'Vincent',
      icon: '🎒',
      color: 'teal',
      createdAt: Date.now() + 2,
      items: [
        {
          id: 'todo_spare_clothes',
          title: 'Check & restock spare clothes for KiGa',
          notes: 'Socks, underwear, pants',
          done: false,
          lastCompletedAt: null,
          nextDueDate: null,
          dueDate: nextWeekday(1),
          assigneeId: '',
          priority: 'Medium',
          recurrence: { type: 'weekly', interval: 1, daysOfWeek: [1], mode: 'schedule' },
        },
      ],
    },
  ];
}

function normalizeTodoLists(rawLists) {
  if (!Array.isArray(rawLists)) return createDefaultTodoLists();
  return rawLists
    .filter(l => l && typeof l === 'object' && l.id)
    .map(l => ({
      id: String(l.id),
      name: typeof l.name === 'string' && l.name.trim() ? l.name.trim() : 'Untitled List',
      icon: typeof l.icon === 'string' && l.icon ? l.icon : '✅',
      color: TODO_LIST_COLORS.some(c => c.key === l.color) ? l.color : 'amber',
      createdAt: Number(l.createdAt) || Date.now(),
      items: Array.isArray(l.items)
        ? l.items
            .filter(it => it && typeof it === 'object' && it.id)
            .map(it => ({
              id: String(it.id),
              title: typeof it.title === 'string' ? it.title : '',
              notes: typeof it.notes === 'string' ? it.notes : '',
              done: !!it.done,
              lastCompletedAt: it.lastCompletedAt || null,
              nextDueDate: it.nextDueDate || null,
              dueDate: it.dueDate || null,
              assigneeId: typeof it.assigneeId === 'string' ? it.assigneeId : '',
              priority: ['Low', 'Medium', 'High'].includes(it.priority) ? it.priority : 'Medium',
              recurrence: normalizeRecurrence(it.recurrence),
            }))
        : [],
    }));
}

function rollOverRecurringTodos(todoLists) {
  const today = todayDateStr();
  let changed = false;
  (todoLists || []).forEach(list => {
    (list.items || []).forEach(item => {
      if (
        item.done &&
        item.recurrence &&
        item.recurrence.type !== 'none' &&
        item.nextDueDate &&
        today >= item.nextDueDate
      ) {
        item.done = false;
        item.dueDate = item.nextDueDate;
        item.nextDueDate = null;
        changed = true;
      }
    });
  });
  return changed;
}

function createSeedData() {
  return {
    schemaVersion: SCHEMA_VERSION,
    nextNum: 9,
    currentView: 'home',
    activeUserId: 'u1',
    collapsedEpics: {},
    users: [
      { id: 'u1', name: 'Alex', color: 'blue' },
      { id: 'u2', name: 'Sam',  color: 'rose' }
    ],
    tickets: [
      {
        id: 'FAM-1',
        type: 'Epic',
        title: 'Weekend Yard Cleanup',
        description: 'Get the patio, lawn, and flower beds ready before Sunday BBQ.',
        status: 'In Progress',
        assigneeId: 'u1',
        priority: 'High',
        dueDate: offsetDate(4),
        parentId: null,
        blockedBy: [],
        blocks: []
      },
      {
        id: 'FAM-2',
        type: 'Task',
        title: 'Buy grass seed & fertilizer',
        description: 'Check the garden center on the way home for shade-tolerant seed.',
        status: 'To Do',
        assigneeId: 'u2',
        priority: 'High',
        dueDate: offsetDate(-1),
        parentId: 'FAM-1',
        blockedBy: [],
        blocks: ['FAM-3']
      },
      {
        id: 'FAM-3',
        type: 'Task',
        title: 'Mow lawn & reseed patchy spots',
        description: 'Wait until Sam picks up the seed bag before starting the back corner.',
        status: 'To Do',
        assigneeId: 'u1',
        priority: 'Medium',
        dueDate: offsetDate(2),
        parentId: 'FAM-1',
        blockedBy: ['FAM-2'],
        blocks: []
      },
      {
        id: 'FAM-4',
        type: 'Subtask',
        title: 'Fuel up the lawnmower',
        description: '',
        status: 'Done',
        assigneeId: 'u1',
        priority: 'Low',
        dueDate: offsetDate(1),
        parentId: 'FAM-3',
        blockedBy: [],
        blocks: []
      },
      {
        id: 'FAM-5',
        type: 'Subtask',
        title: 'Rake leaves near the fence',
        description: '',
        status: 'To Do',
        assigneeId: 'u2',
        priority: 'Low',
        dueDate: offsetDate(2),
        parentId: 'FAM-3',
        blockedBy: [],
        blocks: []
      },
      {
        id: 'FAM-6',
        type: 'Epic',
        title: 'Spring Trip Planning',
        description: 'Organize flights, hotel, and packing list for the long weekend.',
        status: 'To Do',
        assigneeId: 'u2',
        priority: 'Medium',
        dueDate: offsetDate(14),
        parentId: null,
        blockedBy: [],
        blocks: []
      },
      {
        id: 'FAM-7',
        type: 'Task',
        title: 'Compare hotel options near the park',
        description: 'Look for family rooms with breakfast included.',
        status: 'In Review',
        assigneeId: 'u2',
        priority: 'Medium',
        dueDate: offsetDate(6),
        parentId: 'FAM-6',
        blockedBy: [],
        blocks: []
      },
      {
        id: 'FAM-8',
        type: 'Task',
        title: 'Schedule car service',
        description: 'Oil change and tire pressure check.',
        status: 'Done',
        assigneeId: 'u1',
        priority: 'Urgent',
        dueDate: offsetDate(-2),
        parentId: null,
        blockedBy: [],
        blocks: []
      }
    ],
    carePlan: createDefaultCarePlan(),
    todoLists: createDefaultTodoLists(),
  };
}

/* =========================================================================
 * NORMALIZATION, MIGRATION & SYNC
 * ========================================================================= */
function normalizeCarePlan(cp) {
  if (!cp || typeof cp !== 'object') return createDefaultCarePlan();
  const base = createDefaultCarePlan();
  return {
    childName: typeof cp.childName === 'string' && cp.childName.trim() ? cp.childName.trim() : base.childName,
    columns: Array.isArray(cp.columns) && cp.columns.length ? cp.columns : base.columns,
    people: Array.isArray(cp.people) && cp.people.length ? cp.people : base.people,
    days: cp.days && typeof cp.days === 'object' ? cp.days : {},
  };
}

function normalizeState(raw, { isMigration = false } = {}) {
  const seed = createSeedData();
  if (!raw || typeof raw !== 'object') return seed;

  const hadCurrentSchema = raw.schemaVersion && raw.schemaVersion >= SCHEMA_VERSION;
  const users = Array.isArray(raw.users) && raw.users.length ? raw.users : seed.users;
  const tickets = Array.isArray(raw.tickets) ? raw.tickets : seed.tickets;
  const validViews = ['home', 'board', 'backlog', 'careplan', 'todos'];
  let currentView = validViews.includes(raw.currentView) ? raw.currentView : 'home';

  // On schema upgrade, show the updated Home screen once so new hubs are discoverable
  if (isMigration && !hadCurrentSchema) {
    currentView = 'home';
  }

  const todoLists = normalizeTodoLists(raw.todoLists);
  rollOverRecurringTodos(todoLists);

  return {
    schemaVersion: SCHEMA_VERSION,
    nextNum: Number(raw.nextNum) || (tickets.length + 1),
    currentView,
    activeUserId: users.some(u => u.id === raw.activeUserId) ? raw.activeUserId : users[0].id,
    collapsedEpics: raw.collapsedEpics && typeof raw.collapsedEpics === 'object' ? raw.collapsedEpics : {},
    users,
    tickets,
    carePlan: normalizeCarePlan(raw.carePlan),
    todoLists,
  };
}

let state = loadState();
let filters = { search: '', type: 'ALL', priority: 'ALL' };
let draggedTicketId = null;
let _lastCloudWrite = 0;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalizeState(JSON.parse(raw), { isMigration: true });
  } catch (e) {
    console.warn('Could not load state', e);
  }
  return createSeedData();
}

function persistLocal() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Could not save state locally', e);
  }
}

function saveState(cloudPatch = null) {
  persistLocal();

  if (window.cloudBoard && typeof window.cloudBoard.save === 'function') {
    _lastCloudWrite = Date.now();
    const payload = cloudPatch || state;
    window.cloudBoard.save(payload).catch(err => {
      console.warn('Cloud save failed:', err);
      showToast('Cloud sync failed (saved locally)');
    });
  }
}

function saveCareDay(dateStr, dayData) {
  state.carePlan.days[dateStr] = dayData;
  // Pass only the changed day map so concurrent edits to different days merge cleanly in Firestore
  saveState({
    schemaVersion: SCHEMA_VERSION,
    carePlan: {
      days: {
        [dateStr]: dayData
      }
    }
  });
}

function saveCareDaysBatch(daysMap) {
  Object.assign(state.carePlan.days, daysMap);
  saveState({
    schemaVersion: SCHEMA_VERSION,
    carePlan: {
      days: daysMap
    }
  });
}

function saveCarePlanConfig() {
  saveState({
    schemaVersion: SCHEMA_VERSION,
    carePlan: {
      childName: state.carePlan.childName,
      columns: state.carePlan.columns,
      people: state.carePlan.people,
    }
  });
}

function saveTodoLists() {
  saveState({
    schemaVersion: SCHEMA_VERSION,
    todoLists: state.todoLists,
  });
}

function getTodoList(listId) {
  return (state.todoLists || []).find(l => l.id === listId) || null;
}

function findTodoItem(itemId) {
  for (const list of (state.todoLists || [])) {
    const item = (list.items || []).find(it => it.id === itemId);
    if (item) return { list, item };
  }
  return null;
}

/* =========================================================================
 * SHARED HELPERS
 * ========================================================================= */
function getUser(id) {
  return state.users.find(u => u.id === id) || state.users[0];
}

function getUserColor(user) {
  return COLOR_PALETTE.find(c => c.key === user?.color) || COLOR_PALETTE[0];
}

function getCarePerson(id) {
  if (!id) return null;
  return state.carePlan.people.find(p => p.id === id) || null;
}

function getCarePillColor(colorKey) {
  return CARE_PILL_COLORS.find(c => c.key === colorKey) || CARE_PILL_COLORS[0];
}

function getCareDay(dateStr) {
  const existing = state.carePlan.days[dateStr];
  return existing && typeof existing === 'object' ? existing : {};
}

function getTicket(id) {
  return state.tickets.find(t => t.id === id);
}

function isTicketBlocked(ticket) {
  const blockers = (ticket.blockedBy || []).map(getTicket).filter(Boolean);
  return blockers.some(b => b.status !== 'Done');
}

function getPriorityStyle(p) {
  switch (p) {
    case 'Urgent': return 'bg-red-100 text-red-700 border-red-200';
    case 'High':   return 'bg-orange-100 text-orange-700 border-orange-200';
    case 'Medium': return 'bg-amber-50 text-amber-700 border-amber-200';
    default:       return 'bg-slate-100 text-slate-600 border-slate-200';
  }
}

function getTypeBadge(type) {
  if (type === 'Epic') return { label: 'Epic', cls: 'bg-violet-100 text-violet-700', icon: '⚡' };
  if (type === 'Subtask') return { label: 'Subtask', cls: 'bg-emerald-100 text-emerald-700', icon: '↳' };
  return { label: 'Task', cls: 'bg-sky-100 text-sky-700', icon: '✓' };
}

function formatDueDate(dateStr, status) {
  if (!dateStr) return null;
  const today = parseDateStr(todayDateStr());
  const due = parseDateStr(dateStr);
  const diffDays = Math.round((due - today) / 86400000);
  const label = due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const isDone = status === 'Done';
  if (!isDone && diffDays < 0) return { label: `${label} · Overdue`, cls: 'text-red-600 bg-red-50 border-red-200 font-bold', diffDays };
  if (!isDone && diffDays === 0) return { label: `${label} · Today`, cls: 'text-amber-700 bg-amber-50 border-amber-200 font-bold', diffDays };
  if (!isDone && diffDays === 1) return { label: `${label} · Tomorrow`, cls: 'text-amber-700 bg-amber-50 border-amber-200', diffDays };
  return { label, cls: 'text-slate-500 bg-slate-50 border-slate-200', diffDays };
}

function matchesFilters(ticket) {
  const q = filters.search.trim().toLowerCase();
  if (q) {
    const hay = `${ticket.id} ${ticket.title} ${ticket.description || ''}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }
  if (filters.type !== 'ALL' && ticket.type !== filters.type) return false;
  if (filters.priority !== 'ALL' && ticket.priority !== filters.priority) return false;
  return true;
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}
