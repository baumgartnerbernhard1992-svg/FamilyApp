/* =========================================================================
 * TO-DO LISTS & RECURRING TASKS VIEW
 * ========================================================================= */
const todoUI = {
  activeListId: '__DUE__', // '__DUE__' | '__RECURRING__' | list.id
  filter: 'all', // 'all' | 'due' | 'recurring'
  showCompleted: true,
  quickRepeat: 'none',
};

function getTodoStats() {
  const today = todayDateStr();
  let activeCount = 0;
  let dueTodayCount = 0;
  let overdueCount = 0;
  let recurringCount = 0;

  (state.todoLists || []).forEach(list => {
    (list.items || []).forEach(item => {
      if (item.recurrence && item.recurrence.type !== 'none') recurringCount++;
      if (!item.done) {
        activeCount++;
        if (item.dueDate) {
          if (item.dueDate < today) overdueCount++;
          else if (item.dueDate === today) dueTodayCount++;
        }
      }
    });
  });

  return { activeCount, dueTodayCount, overdueCount, recurringCount, dueCount: dueTodayCount + overdueCount };
}

function getDueBadge(dateStr, done) {
  if (!dateStr) return null;
  const today = todayDateStr();
  const diff = Math.round((parseDateStr(dateStr) - parseDateStr(today)) / 86400000);
  if (!done && diff < 0) return { label: `${formatShortDateDE(dateStr)} · Overdue`, cls: 'bg-rose-50 text-rose-700 border-rose-200 font-bold' };
  if (!done && diff === 0) return { label: 'Today', cls: 'bg-amber-50 text-amber-800 border-amber-200 font-bold' };
  if (!done && diff === 1) return { label: 'Tomorrow', cls: 'bg-sky-50 text-sky-700 border-sky-200' };
  return { label: `${getWeekdayShortDE(dateStr)} ${formatShortDateDE(dateStr)}`, cls: 'bg-slate-50 text-slate-500 border-slate-200' };
}

function ensureValidActiveTodoList() {
  const lists = state.todoLists || [];
  if (todoUI.activeListId === '__DUE__' || todoUI.activeListId === '__RECURRING__') return;
  if (!lists.some(l => l.id === todoUI.activeListId)) {
    todoUI.activeListId = lists.length ? lists[0].id : '__DUE__';
  }
}

function renderTodos() {
  const container = document.getElementById('todos-container');
  if (!container) return;

  ensureValidActiveTodoList();
  const lists = state.todoLists || [];
  const stats = getTodoStats();
  const today = todayDateStr();
  const isSmartDue = todoUI.activeListId === '__DUE__';
  const isSmartRecurring = todoUI.activeListId === '__RECURRING__';
  const activeList = (!isSmartDue && !isSmartRecurring) ? getTodoList(todoUI.activeListId) : null;

  // Collect visible items
  let entries = [];
  if (isSmartDue) {
    lists.forEach(list => {
      (list.items || []).forEach(item => {
        if (!item.done && item.dueDate && item.dueDate <= today) {
          entries.push({ list, item });
        }
      });
    });
  } else if (isSmartRecurring) {
    lists.forEach(list => {
      (list.items || []).forEach(item => {
        if (item.recurrence && item.recurrence.type !== 'none') {
          entries.push({ list, item });
        }
      });
    });
  } else if (activeList) {
    entries = (activeList.items || []).map(item => ({ list: activeList, item }));
  }

  // Filter chips (only inside custom lists)
  if (activeList) {
    if (todoUI.filter === 'due') {
      entries = entries.filter(e => !e.item.done && e.item.dueDate && e.item.dueDate <= today);
    } else if (todoUI.filter === 'recurring') {
      entries = entries.filter(e => e.item.recurrence && e.item.recurrence.type !== 'none');
    }
  }

  const sortEntries = (arr) => arr.sort((a, b) => {
    const ad = a.item.dueDate || '9999-99-99';
    const bd = b.item.dueDate || '9999-99-99';
    if (ad !== bd) return ad.localeCompare(bd);
    const pOrder = { High: 0, Medium: 1, Low: 2 };
    return (pOrder[a.item.priority] ?? 1) - (pOrder[b.item.priority] ?? 1);
  });

  const activeEntries = sortEntries(entries.filter(e => !e.item.done));
  const doneEntries = entries.filter(e => e.item.done).sort((a, b) =>
    (b.item.lastCompletedAt || '').localeCompare(a.item.lastCompletedAt || '')
  );

  const hasNonRecurringDone = doneEntries.some(e => !e.item.recurrence || e.item.recurrence.type === 'none');
  const hasRecurringDone = doneEntries.some(e => e.item.recurrence && e.item.recurrence.type !== 'none');

  const headerTitle = isSmartDue
    ? 'Due & Today'
    : isSmartRecurring
      ? 'Recurring Tasks'
      : activeList ? activeList.name : 'To-Do Lists';
  const headerIcon = isSmartDue ? '📅' : isSmartRecurring ? '↻' : (activeList ? activeList.icon : '✅');
  const headerSubtitle = isSmartDue
    ? 'Overdue & due-today items across all lists'
    : isSmartRecurring
      ? 'Cleaning routines and repeating tasks that reset automatically'
      : `${activeEntries.length} open · ${doneEntries.length} done`;
  const activeColor = activeList ? getTodoListColor(activeList.color) : null;

  const targetListIdForAdd = activeList ? activeList.id : (lists[0]?.id || '');

  container.innerHTML = `
    <div class="space-y-4 view-enter">
      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">To-Do Lists</h2>
          <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
            Multiple lists with recurring tasks that automatically reset when due again.
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="openTodoListModal()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs sm:text-sm font-bold text-slate-700 shadow-xs transition-colors whitespace-nowrap">
            + New List
          </button>
          <button onclick="openTodoItemModal({ listId: '${targetListIdForAdd}' })" ${!lists.length ? 'disabled' : ''}
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors whitespace-nowrap disabled:opacity-40">
            + New Task
          </button>
        </div>
      </div>

      <!-- Mobile Horizontal List Pills -->
      <div class="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        <button onclick="selectTodoList('__DUE__')"
          class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${isSmartDue ? 'bg-slate-900 text-white border-slate-900 shadow-xs' : 'bg-white text-slate-600 border-slate-200'}">
          📅 Due &amp; Today
          <span class="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${isSmartDue ? 'bg-white/20 text-white' : stats.dueCount ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'}">${stats.dueCount}</span>
        </button>
        <button onclick="selectTodoList('__RECURRING__')"
          class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${isSmartRecurring ? 'bg-violet-600 text-white border-violet-600 shadow-xs' : 'bg-white text-slate-600 border-slate-200'}">
          ↻ Recurring
          <span class="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${isSmartRecurring ? 'bg-white/20 text-white' : 'bg-violet-50 text-violet-700'}">${stats.recurringCount}</span>
        </button>
        ${lists.map(list => {
          const lc = getTodoListColor(list.color);
          const openCount = (list.items || []).filter(i => !i.done).length;
          const active = todoUI.activeListId === list.id;
          return `
            <button onclick="selectTodoList('${list.id}')"
              style="${active ? `background:${lc.accent};color:#fff;border-color:${lc.accent};` : ''}"
              class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${active ? 'shadow-xs' : 'bg-white text-slate-700 border-slate-200'}">
              <span>${escapeHtml(list.icon)}</span>
              <span>${escapeHtml(list.name)}</span>
              <span class="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'}">${openCount}</span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Main Layout: Sidebar (desktop) + Active List Panel -->
      <div class="flex flex-col lg:flex-row gap-5 items-start">
        <!-- Desktop Sidebar -->
        <aside class="hidden lg:block w-72 shrink-0 bg-white border border-slate-200 rounded-3xl p-3 shadow-xs space-y-1">
          <p class="px-3 pt-1 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Smart Views</p>
          <button onclick="selectTodoList('__DUE__')"
            class="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl text-sm font-bold transition-colors ${isSmartDue ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-50'}">
            <span class="flex items-center gap-2.5 truncate"><span>📅</span> Due &amp; Today</span>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold ${isSmartDue ? 'bg-white/20 text-white' : stats.dueCount ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'}">${stats.dueCount}</span>
          </button>
          <button onclick="selectTodoList('__RECURRING__')"
            class="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl text-sm font-bold transition-colors ${isSmartRecurring ? 'bg-violet-600 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-50'}">
            <span class="flex items-center gap-2.5 truncate"><span>↻</span> Recurring Tasks</span>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold ${isSmartRecurring ? 'bg-white/20 text-white' : 'bg-violet-50 text-violet-700'}">${stats.recurringCount}</span>
          </button>

          <div class="pt-3 pb-1 px-3 flex items-center justify-between">
            <p class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">My Lists</p>
            <button onclick="openTodoListModal()" class="text-[11px] font-bold text-amber-600 hover:underline">+ Add</button>
          </div>

          ${lists.length ? lists.map(list => {
            const lc = getTodoListColor(list.color);
            const openCount = (list.items || []).filter(i => !i.done).length;
            const active = todoUI.activeListId === list.id;
            return `
              <button onclick="selectTodoList('${list.id}')"
                class="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl text-sm font-bold transition-all ${active ? 'bg-slate-100 text-slate-900 shadow-xs' : 'text-slate-700 hover:bg-slate-50'}">
                <span class="flex items-center gap-2.5 min-w-0">
                  <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${lc.accent}"></span>
                  <span class="shrink-0">${escapeHtml(list.icon)}</span>
                  <span class="truncate">${escapeHtml(list.name)}</span>
                </span>
                <span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold shrink-0 ${openCount ? 'bg-white border border-slate-200 text-slate-700' : 'text-slate-400'}">${openCount}</span>
              </button>
            `;
          }).join('') : `
            <p class="px-3 py-4 text-xs text-slate-400 text-center">No lists yet.</p>
          `}
        </aside>

        <!-- Active List Panel -->
        <div class="flex-1 w-full min-w-0 bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
          <!-- Panel Header -->
          <div class="px-4 sm:px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3"
               style="${activeColor ? `background:linear-gradient(135deg, ${activeColor.bg}55 0%, #ffffff 75%);` : 'background:#f8fafc;'}">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-11 h-11 rounded-2xl flex items-center justify-center text-xl shadow-xs shrink-0"
                   style="${activeColor ? `background:${activeColor.bg};border:1px solid ${activeColor.border};` : 'background:#e2e8f0;'}">
                ${escapeHtml(headerIcon)}
              </div>
              <div class="min-w-0">
                <h3 class="text-lg font-extrabold text-slate-900 truncate">${escapeHtml(headerTitle)}</h3>
                <p class="text-xs text-slate-500 font-medium">${escapeHtml(headerSubtitle)}</p>
              </div>
            </div>

            <div class="flex items-center gap-2 flex-wrap">
              ${activeList ? `
                <div class="flex items-center bg-white/80 p-0.5 rounded-xl border border-slate-200">
                  ${[
                    { id: 'all', label: 'All' },
                    { id: 'due', label: 'Due' },
                    { id: 'recurring', label: '↻ Repeat' }
                  ].map(f => `
                    <button onclick="setTodoFilter('${f.id}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${todoUI.filter === f.id ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}">
                      ${f.label}
                    </button>
                  `).join('')}
                </div>
                <button onclick="openTodoListModal('${activeList.id}')" title="Edit list" class="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 transition-colors">
                  Edit List
                </button>
              ` : ''}
            </div>
          </div>

          <!-- Quick Add Bar -->
          ${targetListIdForAdd ? `
            <form onsubmit="handleQuickAddTodo(event, '${targetListIdForAdd}')" class="px-4 sm:px-6 py-3 bg-slate-50/70 border-b border-slate-100 flex flex-wrap sm:flex-nowrap items-center gap-2">
              <input id="quick-todo-title" data-todo-input="true" type="text" required
                placeholder="${isSmartRecurring ? 'Add a recurring task (e.g., Mop kitchen floor)...' : activeList ? `Add to ${escapeHtml(activeList.name)}...` : 'Quick add task...'}"
                class="flex-1 min-w-[180px] px-3.5 py-2 text-sm font-medium bg-white border border-slate-300 focus:border-amber-500 rounded-xl outline-none" />
              <select id="quick-todo-repeat" class="px-2.5 py-2 text-xs font-bold bg-white border border-slate-300 rounded-xl outline-none focus:border-amber-500"
                onchange="todoUI.quickRepeat = this.value">
                <option value="none" ${!isSmartRecurring && todoUI.quickRepeat === 'none' ? 'selected' : ''}>One-time</option>
                <option value="daily" ${(isSmartRecurring && todoUI.quickRepeat === 'none') || todoUI.quickRepeat === 'daily' ? 'selected' : ''}>↻ Daily</option>
                <option value="every3" ${todoUI.quickRepeat === 'every3' ? 'selected' : ''}>↻ Every 3 days</option>
                <option value="weekly" ${todoUI.quickRepeat === 'weekly' ? 'selected' : ''}>↻ Weekly</option>
                <option value="every14" ${todoUI.quickRepeat === 'every14' ? 'selected' : ''}>↻ Every 2 weeks</option>
                <option value="monthly" ${todoUI.quickRepeat === 'monthly' ? 'selected' : ''}>↻ Monthly</option>
              </select>
              <button type="submit" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold shadow-xs shrink-0 transition-colors">
                Add
              </button>
            </form>
          ` : ''}

          <!-- Active Items -->
          <div class="divide-y divide-slate-100">
            ${activeEntries.length ? activeEntries.map(({ list, item }) =>
              renderTodoItemRow(list, item, isSmartDue || isSmartRecurring)
            ).join('') : `
              <div class="px-6 py-12 text-center">
                <div class="text-3xl mb-2">${isSmartDue ? '🎉' : '✨'}</div>
                <p class="text-sm font-bold text-slate-700">
                  ${isSmartDue ? 'Nothing overdue or due today!' : 'No open tasks here yet.'}
                </p>
                <p class="text-xs text-slate-400 mt-1">
                  ${isSmartDue ? 'Enjoy the breather, or add something above.' : 'Use the box above to add a one-time or recurring task.'}
                </p>
              </div>
            `}
          </div>

          <!-- Completed Section -->
          ${doneEntries.length ? `
            <div class="border-t border-slate-200 bg-slate-50/60">
              <div class="px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2">
                <button onclick="toggleTodoCompletedSection()" class="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 hover:text-slate-800">
                  <svg class="w-4 h-4 transition-transform ${todoUI.showCompleted ? '' : '-rotate-90'}" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                  Completed (${doneEntries.length})
                </button>
                <div class="flex items-center gap-3">
                  ${hasRecurringDone && activeList ? `
                    <button onclick="resetRecurringInList('${activeList.id}')" class="text-[11px] font-bold text-violet-700 hover:underline">
                      Reset recurring
                    </button>
                  ` : ''}
                  ${hasNonRecurringDone && activeList ? `
                    <button onclick="clearCompletedInList('${activeList.id}')" class="text-[11px] font-bold text-rose-600 hover:underline">
                      Clear done
                    </button>
                  ` : ''}
                </div>
              </div>
              <div class="${todoUI.showCompleted ? 'divide-y divide-slate-100 border-t border-slate-100' : 'hidden'}">
                ${doneEntries.map(({ list, item }) =>
                  renderTodoItemRow(list, item, isSmartDue || isSmartRecurring)
                ).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderTodoItemRow(list, item, showListBadge = false) {
  const lc = getTodoListColor(list.color);
  const recLabel = formatRecurrenceLabel(item.recurrence);
  const due = getDueBadge(item.dueDate, item.done);
  const user = item.assigneeId ? state.users.find(u => u.id === item.assigneeId) : null;
  const uc = user ? getUserColor(user) : null;

  return `
    <div class="group px-4 sm:px-6 py-3 flex items-start gap-3 hover:bg-slate-50/80 transition-colors ${item.done ? 'bg-slate-50/40' : ''}">
      <button type="button"
        onclick="toggleTodoItemDone('${list.id}', '${item.id}')"
        aria-label="${item.done ? 'Mark incomplete' : 'Mark complete'}"
        style="${item.done ? `background:${lc.accent};border-color:${lc.accent};` : `border-color:${lc.border};`}"
        class="mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all hover:scale-105 active:scale-95 bg-white">
        ${item.done ? `
          <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        ` : ''}
      </button>

      <div class="flex-1 min-w-0 cursor-pointer" onclick="openTodoItemModal({ listId: '${list.id}', itemId: '${item.id}' })">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-sm font-semibold ${item.done ? 'line-through text-slate-400' : 'text-slate-800'} group-hover:text-slate-950">
            ${escapeHtml(item.title)}
          </span>
          ${item.priority === 'High' && !item.done ? `<span class="px-1.5 py-0.5 rounded bg-orange-100 text-orange-700 text-[10px] font-bold">High</span>` : ''}
        </div>
        ${item.notes ? `<p class="text-xs text-slate-400 truncate mt-0.5">${escapeHtml(item.notes)}</p>` : ''}

        <div class="flex items-center gap-1.5 flex-wrap mt-1.5">
          ${showListBadge ? `
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${lc.badge}">
              ${escapeHtml(list.icon)} ${escapeHtml(list.name)}
            </span>
          ` : ''}
          ${recLabel ? `
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-violet-50 text-violet-700 border border-violet-200">
              ↻ ${escapeHtml(recLabel)}
            </span>
          ` : ''}
          ${item.done && recLabel && item.nextDueDate ? `
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Next: ${getWeekdayShortDE(item.nextDueDate)} ${formatShortDateDE(item.nextDueDate)}
            </span>
          ` : due ? `
            <span class="px-1.5 py-0.5 rounded-md text-[10px] border ${due.cls}">${due.label}</span>
          ` : ''}
        </div>
      </div>

      ${user ? `
        <span class="w-6 h-6 rounded-full ${uc.avatar} text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5" title="${escapeHtml(user.name)}">
          ${escapeHtml(user.name.charAt(0).toUpperCase())}
        </span>
      ` : ''}
    </div>
  `;
}

/* =========================================================================
 * TO-DO INTERACTIONS
 * ========================================================================= */
function selectTodoList(listId) {
  todoUI.activeListId = listId;
  todoUI.filter = 'all';
  renderTodos();
}

function setTodoFilter(filter) {
  todoUI.filter = filter;
  renderTodos();
}

function toggleTodoCompletedSection() {
  todoUI.showCompleted = !todoUI.showCompleted;
  renderTodos();
}

function handleQuickAddTodo(e, listId) {
  e.preventDefault();
  const list = getTodoList(listId);
  const input = document.getElementById('quick-todo-title');
  const repeatSel = document.getElementById('quick-todo-repeat');
  const title = (input?.value || '').trim();
  if (!list || !title) return;

  const rep = repeatSel?.value || 'none';
  const today = todayDateStr();
  let recurrence = { type: 'none', interval: 1, daysOfWeek: [], mode: 'schedule' };
  let dueDate = null;

  if (rep === 'daily') {
    recurrence = { type: 'daily', interval: 1, daysOfWeek: [], mode: 'schedule' };
    dueDate = today;
  } else if (rep === 'every3') {
    recurrence = { type: 'interval', interval: 3, daysOfWeek: [], mode: 'completion' };
    dueDate = today;
  } else if (rep === 'weekly') {
    recurrence = { type: 'weekly', interval: 1, daysOfWeek: [parseDateStr(today).getDay()], mode: 'schedule' };
    dueDate = today;
  } else if (rep === 'every14') {
    recurrence = { type: 'interval', interval: 14, daysOfWeek: [], mode: 'completion' };
    dueDate = today;
  } else if (rep === 'monthly') {
    recurrence = { type: 'monthly', interval: 1, daysOfWeek: [], mode: 'schedule' };
    dueDate = today;
  } else if (todoUI.activeListId === '__DUE__') {
    dueDate = today;
  }

  list.items.unshift({
    id: 'todo_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    title,
    notes: '',
    done: false,
    lastCompletedAt: null,
    nextDueDate: null,
    dueDate,
    assigneeId: '',
    priority: 'Medium',
    recurrence,
  });

  if (input) input.value = '';
  saveTodoLists();
  renderAll();
  showToast(`Added to ${list.name}`);
}

function toggleTodoItemDone(listId, itemId) {
  const list = getTodoList(listId);
  if (!list) return;
  const item = list.items.find(it => it.id === itemId);
  if (!item) return;

  const isRecurring = item.recurrence && item.recurrence.type !== 'none';
  if (!item.done) {
    item.done = true;
    item.lastCompletedAt = todayDateStr();
    if (isRecurring) {
      item.nextDueDate = computeNextRecurrenceDate(item.recurrence, item.dueDate);
      showToast(`Done! Next: ${getWeekdayShortDE(item.nextDueDate)} ${formatShortDateDE(item.nextDueDate)}`);
    } else {
      item.nextDueDate = null;
    }
  } else {
    item.done = false;
    item.nextDueDate = null;
  }

  saveTodoLists();
  renderAll();
}

function resetRecurringInList(listId) {
  const list = getTodoList(listId);
  if (!list) return;
  let count = 0;
  list.items.forEach(item => {
    if (item.done && item.recurrence && item.recurrence.type !== 'none') {
      item.done = false;
      item.nextDueDate = null;
      item.dueDate = todayDateStr();
      count++;
    }
  });
  if (count > 0) {
    saveTodoLists();
    renderAll();
    showToast(`Reset ${count} recurring task${count === 1 ? '' : 's'}`);
  }
}

function clearCompletedInList(listId) {
  const list = getTodoList(listId);
  if (!list) return;
  const before = list.items.length;
  // Never auto-delete recurring tasks — only remove one-time completed items
  list.items = list.items.filter(item => {
    const isRecurring = item.recurrence && item.recurrence.type !== 'none';
    return !item.done || isRecurring;
  });
  const removed = before - list.items.length;
  if (removed > 0) {
    saveTodoLists();
    renderAll();
    showToast(`Cleared ${removed} completed item${removed === 1 ? '' : 's'}`);
  }
}

/* =========================================================================
 * CREATE / EDIT TO-DO LIST MODAL
 * ========================================================================= */
function openTodoListModal(listId = null) {
  const modal = document.getElementById('todo-list-modal');
  const existing = listId ? getTodoList(listId) : null;

  document.getElementById('todo-list-modal-title').textContent = existing ? 'Edit To-Do List' : 'New To-Do List';
  document.getElementById('todo-list-id').value = existing ? existing.id : '';
  document.getElementById('todo-list-name').value = existing ? existing.name : '';
  document.getElementById('todo-list-icon').value = existing ? existing.icon : '✅';
  document.getElementById('todo-list-color').value = existing ? existing.color : 'amber';
  document.getElementById('delete-todo-list-btn').classList.toggle('hidden', !existing);

  renderTodoListIconPicker(existing ? existing.icon : '✅');
  renderTodoListColorPicker(existing ? existing.color : 'amber');

  modal.classList.remove('hidden');
  setTimeout(() => document.getElementById('todo-list-name').focus(), 50);
}

function closeTodoListModal() {
  document.getElementById('todo-list-modal').classList.add('hidden');
}

function renderTodoListIconPicker(selected) {
  const el = document.getElementById('todo-list-icon-picker');
  el.innerHTML = TODO_LIST_ICONS.map(ic => `
    <button type="button" onclick="pickTodoListIcon('${ic}')"
      class="w-9 h-9 rounded-xl text-lg flex items-center justify-center border transition-all ${ic === selected ? 'bg-amber-100 border-amber-400 scale-105 shadow-xs' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}">
      ${ic}
    </button>
  `).join('');
}

function pickTodoListIcon(ic) {
  document.getElementById('todo-list-icon').value = ic;
  renderTodoListIconPicker(ic);
}

function renderTodoListColorPicker(selected) {
  const el = document.getElementById('todo-list-color-picker');
  el.innerHTML = TODO_LIST_COLORS.map(c => `
    <button type="button" onclick="pickTodoListColor('${c.key}')" title="${c.label}"
      style="background:${c.accent};"
      class="w-7 h-7 rounded-full transition-all ${c.key === selected ? 'ring-2 ring-offset-2 ring-slate-800 scale-110' : 'opacity-75 hover:opacity-100'}">
    </button>
  `).join('');
}

function pickTodoListColor(key) {
  document.getElementById('todo-list-color').value = key;
  renderTodoListColorPicker(key);
}

function saveTodoListModal(e) {
  e.preventDefault();
  const id = document.getElementById('todo-list-id').value;
  const name = document.getElementById('todo-list-name').value.trim();
  const icon = document.getElementById('todo-list-icon').value || '✅';
  const color = document.getElementById('todo-list-color').value || 'amber';
  if (!name) return;

  if (id) {
    const existing = getTodoList(id);
    if (existing) {
      existing.name = name;
      existing.icon = icon;
      existing.color = color;
      showToast(`Updated "${name}"`);
    }
  } else {
    const newId = 'list_' + Date.now();
    state.todoLists.push({
      id: newId,
      name,
      icon,
      color,
      createdAt: Date.now(),
      items: [],
    });
    todoUI.activeListId = newId;
    showToast(`Created "${name}"`);
  }

  saveTodoLists();
  closeTodoListModal();
  renderAll();
}

function deleteCurrentTodoList() {
  const id = document.getElementById('todo-list-id').value;
  const list = getTodoList(id);
  if (!list) return;
  if (!confirm(`Delete "${list.name}" and all ${list.items.length} task(s) inside it?`)) return;
  state.todoLists = state.todoLists.filter(l => l.id !== id);
  todoUI.activeListId = state.todoLists.length ? state.todoLists[0].id : '__DUE__';
  saveTodoLists();
  closeTodoListModal();
  renderAll();
  showToast(`Deleted "${list.name}"`);
}

/* =========================================================================
 * CREATE / EDIT TO-DO ITEM MODAL (FULL RECURRENCE BUILDER)
 * ========================================================================= */
function openTodoItemModal(opts = {}) {
  const lists = state.todoLists || [];
  if (!lists.length) {
    openTodoListModal();
    return;
  }

  const list = getTodoList(opts.listId) || lists[0];
  const item = opts.itemId ? list.items.find(i => i.id === opts.itemId) : null;
  const rec = normalizeRecurrence(item?.recurrence);

  document.getElementById('todo-item-modal-title').textContent = item ? 'Edit Task' : 'New Task';
  document.getElementById('todo-item-id').value = item ? item.id : '';
  document.getElementById('todo-item-orig-list').value = list.id;
  document.getElementById('todo-item-title').value = item ? item.title : '';
  document.getElementById('todo-item-notes').value = item ? (item.notes || '') : '';
  document.getElementById('todo-item-due').value = item ? (item.dueDate || '') : (opts.dueDate || '');
  document.getElementById('todo-item-priority').value = item ? (item.priority || 'Medium') : 'Medium';

  const listSel = document.getElementById('todo-item-list');
  listSel.innerHTML = lists.map(l => `<option value="${l.id}">${escapeHtml(l.icon)} ${escapeHtml(l.name)}</option>`).join('');
  listSel.value = list.id;

  const assigneeSel = document.getElementById('todo-item-assignee');
  assigneeSel.innerHTML = `<option value="">Anyone</option>` + state.users.map(u => `<option value="${u.id}">${escapeHtml(u.name)}</option>`).join('');
  assigneeSel.value = item?.assigneeId || '';

  document.getElementById('todo-rec-type').value = rec.type;
  document.getElementById('todo-rec-interval').value = rec.interval || 1;
  document.getElementById('todo-rec-mode').value = rec.mode || 'schedule';

  document.querySelectorAll('.todo-rec-dow').forEach(cb => {
    cb.checked = rec.daysOfWeek.includes(Number(cb.value));
  });

  updateTodoRecurrenceUI();
  document.getElementById('delete-todo-item-btn').classList.toggle('hidden', !item);

  document.getElementById('todo-item-modal').classList.remove('hidden');
  setTimeout(() => document.getElementById('todo-item-title').focus(), 50);
}

function closeTodoItemModal() {
  document.getElementById('todo-item-modal').classList.add('hidden');
}

function updateTodoRecurrenceUI() {
  const type = document.getElementById('todo-rec-type').value;
  const details = document.getElementById('todo-rec-details');
  const intervalWrap = document.getElementById('todo-rec-interval-wrap');
  const intervalUnit = document.getElementById('todo-rec-interval-unit');
  const dowWrap = document.getElementById('todo-rec-dow-wrap');

  details.classList.toggle('hidden', type === 'none');
  dowWrap.classList.toggle('hidden', type !== 'weekly');

  if (type === 'weekly') {
    intervalWrap.classList.add('hidden');
  } else {
    intervalWrap.classList.remove('hidden');
    intervalUnit.textContent = type === 'monthly' ? 'month(s)' : 'day(s)';
  }
}

function saveTodoItemModal(e) {
  e.preventDefault();
  const itemId = document.getElementById('todo-item-id').value;
  const origListId = document.getElementById('todo-item-orig-list').value;
  const targetListId = document.getElementById('todo-item-list').value;
  const title = document.getElementById('todo-item-title').value.trim();
  if (!title) return;

  const recType = document.getElementById('todo-rec-type').value;
  const recInterval = Math.max(1, parseInt(document.getElementById('todo-rec-interval').value, 10) || 1);
  const recMode = document.getElementById('todo-rec-mode').value === 'completion' ? 'completion' : 'schedule';
  const daysOfWeek = recType === 'weekly'
    ? Array.from(document.querySelectorAll('.todo-rec-dow:checked')).map(cb => Number(cb.value))
    : [];

  const recurrence = normalizeRecurrence({
    type: recType,
    interval: recInterval,
    daysOfWeek,
    mode: recMode,
  });

  const dueDate = document.getElementById('todo-item-due').value || (recType !== 'none' ? todayDateStr() : null);

  const payload = {
    title,
    notes: document.getElementById('todo-item-notes').value.trim(),
    dueDate,
    priority: document.getElementById('todo-item-priority').value,
    assigneeId: document.getElementById('todo-item-assignee').value || '',
    recurrence,
  };

  const targetList = getTodoList(targetListId);
  if (!targetList) return;

  if (itemId) {
    const origList = getTodoList(origListId);
    const existing = origList?.items.find(i => i.id === itemId);
    if (existing) {
      Object.assign(existing, payload);
      if (existing.done && recurrence.type !== 'none' && !existing.nextDueDate) {
        existing.nextDueDate = computeNextRecurrenceDate(recurrence, existing.dueDate);
      }
      if (origListId !== targetListId) {
        origList.items = origList.items.filter(i => i.id !== itemId);
        targetList.items.unshift(existing);
      }
      showToast('Task updated');
    }
  } else {
    targetList.items.unshift({
      id: 'todo_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      ...payload,
      done: false,
      lastCompletedAt: null,
      nextDueDate: null,
    });
    showToast(`Added to ${targetList.name}`);
  }

  saveTodoLists();
  closeTodoItemModal();
  renderAll();
}

function deleteCurrentTodoItem() {
  const itemId = document.getElementById('todo-item-id').value;
  const origListId = document.getElementById('todo-item-orig-list').value;
  const list = getTodoList(origListId);
  if (!list || !itemId) return;
  list.items = list.items.filter(i => i.id !== itemId);
  saveTodoLists();
  closeTodoItemModal();
  renderAll();
  showToast('Task deleted');
}
