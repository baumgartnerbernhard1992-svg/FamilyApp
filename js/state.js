/* =========================================================================
 * STATE, CONSTANTS, DATE HELPERS & STORAGE
 * ========================================================================= */
const STORAGE_KEY = 'familyboard_v1_data';
const SCHEMA_VERSION = 2;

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

  const hadV2 = raw.schemaVersion && raw.schemaVersion >= SCHEMA_VERSION;
  const users = Array.isArray(raw.users) && raw.users.length ? raw.users : seed.users;
  const tickets = Array.isArray(raw.tickets) ? raw.tickets : seed.tickets;
  const validViews = ['home', 'board', 'backlog', 'careplan'];
  let currentView = validViews.includes(raw.currentView) ? raw.currentView : 'home';

  // On first upgrade from v1 -> v2, show the new Home screen once
  if (isMigration && !hadV2) {
    currentView = 'home';
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    nextNum: Number(raw.nextNum) || (tickets.length + 1),
    currentView,
    activeUserId: users.some(u => u.id === raw.activeUserId) ? raw.activeUserId : users[0].id,
    collapsedEpics: raw.collapsedEpics && typeof raw.collapsedEpics === 'object' ? raw.collapsedEpics : {},
    users,
    tickets,
    carePlan: normalizeCarePlan(raw.carePlan),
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
