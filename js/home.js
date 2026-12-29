/* =========================================================================
 * HOME SCREEN VIEW
 * ========================================================================= */
function renderHome() {
  const container = document.getElementById('home-content');
  if (!container) return;

  const activeUser = getUser(state.activeUserId);
  const today = todayDateStr();
  const tomorrow = offsetDate(1, today);
  const todayObj = parseDateStr(today);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const formattedToday = todayObj.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  // Jira / FamilyBoard stats
  const openTickets = state.tickets.filter(t => t.status !== 'Done' && t.type !== 'Subtask');
  const inProgressCount = state.tickets.filter(t => t.status === 'In Progress').length;
  const overdueTickets = state.tickets.filter(t => {
    if (t.status === 'Done' || !t.dueDate) return false;
    return t.dueDate < today;
  });
  const blockedCount = state.tickets.filter(t => t.status !== 'Done' && isTicketBlocked(t)).length;

  // Upcoming 7-day Betreuungsplan coverage (weekdays only)
  const cols = state.carePlan.columns;
  const next7Dates = Array.from({ length: 7 }, (_, i) => offsetDate(i, today));
  let weekdaySlotsTotal = 0;
  let weekdaySlotsFilled = 0;
  let nextOpenWeekday = null;

  next7Dates.forEach(ds => {
    if (isWeekendDate(ds)) return;
    const day = getCareDay(ds);
    let dayHasGap = false;
    cols.forEach(col => {
      weekdaySlotsTotal++;
      if (day[col.id]) weekdaySlotsFilled++;
      else dayHasGap = true;
    });
    if (dayHasGap && !nextOpenWeekday) nextOpenWeekday = ds;
  });

  const coveragePct = weekdaySlotsTotal ? Math.round((weekdaySlotsFilled / weekdaySlotsTotal) * 100) : 0;

  // Urgent / Overdue / Due soon tickets for quick focus
  const focusTickets = state.tickets
    .filter(t => t.status !== 'Done' && t.type !== 'Subtask')
    .sort((a, b) => {
      const aOver = a.dueDate && a.dueDate < today ? 0 : 1;
      const bOver = b.dueDate && b.dueDate < today ? 0 : 1;
      if (aOver !== bOver) return aOver - bOver;
      const pOrder = { Urgent: 0, High: 1, Medium: 2, Low: 3 };
      const ap = pOrder[a.priority] ?? 9;
      const bp = pOrder[b.priority] ?? 9;
      if (ap !== bp) return ap - bp;
      return (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
    })
    .slice(0, 4);

  const next5Dates = Array.from({ length: 5 }, (_, i) => offsetDate(i, today));

  container.innerHTML = `
    <div class="space-y-6 view-enter">
      <!-- Greeting Banner -->
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p class="text-xs font-bold uppercase tracking-wider text-indigo-600">${escapeHtml(formattedToday)}</p>
          <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-0.5">
            ${greeting}, ${escapeHtml(activeUser.name)}
          </h2>
          <p class="text-sm text-slate-500 mt-1">Jump into family tasks or plan ${escapeHtml(state.carePlan.childName)}'s daily care schedule.</p>
        </div>
      </div>

      <!-- TWO PRIMARY HUB CARDS -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        <!-- Card 1: FamilyBoard (Jira-like Organization) -->
        <div class="group relative bg-white border border-slate-200 hover:border-indigo-300 rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between overflow-hidden">
          <div class="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-gradient-to-br from-indigo-100/80 to-violet-100/40 pointer-events-none"></div>
          <div class="relative">
            <div class="flex items-start justify-between gap-3 mb-4">
              <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                </svg>
              </div>
              <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Kanban &amp; Backlog
              </span>
            </div>

            <h3 class="text-xl font-extrabold text-slate-900 tracking-tight">FamilyBoard</h3>
            <p class="text-sm text-slate-500 mt-1">
              Track household projects, epics, subtasks, priorities, and dependencies.
            </p>

            <!-- Live Stats Grid -->
            <div class="grid grid-cols-3 gap-2 mt-5">
              <div class="bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-2.5">
                <div class="text-lg font-extrabold text-slate-900">${openTickets.length}</div>
                <div class="text-[11px] font-semibold text-slate-500">Open</div>
              </div>
              <div class="bg-blue-50/70 border border-blue-200/70 rounded-2xl px-3 py-2.5">
                <div class="text-lg font-extrabold text-blue-700">${inProgressCount}</div>
                <div class="text-[11px] font-semibold text-blue-600/80">In Progress</div>
              </div>
              <div class="${overdueTickets.length ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50/70 border-emerald-200/70'} border rounded-2xl px-3 py-2.5">
                <div class="text-lg font-extrabold ${overdueTickets.length ? 'text-rose-700' : 'text-emerald-700'}">${overdueTickets.length}</div>
                <div class="text-[11px] font-semibold ${overdueTickets.length ? 'text-rose-600/80' : 'text-emerald-600/80'}">Overdue</div>
              </div>
            </div>
            ${blockedCount ? `<p class="mt-2.5 text-xs font-semibold text-amber-700">⚠ ${blockedCount} ticket${blockedCount === 1 ? '' : 's'} currently blocked by dependencies.</p>` : ''}
          </div>

          <div class="relative flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-slate-100">
            <button onclick="switchView('board')" class="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white text-sm font-bold shadow-sm transition-all whitespace-nowrap">
              Open Board
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
            <button onclick="switchView('backlog')" class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition-colors whitespace-nowrap">
              Backlog
            </button>
            <button onclick="openTicketModal()" title="Quick add ticket" class="p-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Card 2: Betreuungsplan (Spreadsheet Overview) -->
        <div class="group relative bg-white border border-slate-200 hover:border-teal-300 rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between overflow-hidden">
          <div class="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-gradient-to-br from-teal-100/80 to-emerald-100/40 pointer-events-none"></div>
          <div class="relative">
            <div class="flex items-start justify-between gap-3 mb-4">
              <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white flex items-center justify-center shadow-md shadow-teal-600/20">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
                Spreadsheet Plan
              </span>
            </div>

            <h3 class="text-xl font-extrabold text-slate-900 tracking-tight">Betreuungsplan ${escapeHtml(state.carePlan.childName)}</h3>
            <p class="text-sm text-slate-500 mt-1">
              Organize kindergarten drop-off, pick-up, afternoon care, and bedtime for every day.
            </p>

            <!-- Next 7-day coverage bar -->
            <div class="mt-5 bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5">
              <div class="flex items-center justify-between text-xs font-bold mb-2">
                <span class="text-slate-600">Next 7 days coverage (weekdays)</span>
                <span class="${coveragePct === 100 ? 'text-emerald-700' : 'text-teal-700'}">${weekdaySlotsFilled}/${weekdaySlotsTotal} slots (${coveragePct}%)</span>
              </div>
              <div class="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div class="h-full rounded-full transition-all ${coveragePct === 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-teal-500 to-emerald-500'}" style="width:${coveragePct}%"></div>
              </div>
              <div class="mt-2.5 text-xs ${nextOpenWeekday ? 'text-amber-700 font-semibold' : 'text-emerald-700 font-semibold'}">
                ${nextOpenWeekday
                  ? `Next open weekday: ${getWeekdayShortDE(nextOpenWeekday)} ${formatDateDE(nextOpenWeekday)}`
                  : 'All upcoming weekday slots are covered!'}
              </div>
            </div>
          </div>

          <div class="relative flex items-center gap-2 mt-5 pt-4 border-t border-slate-100">
            <button onclick="switchView('careplan')" class="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.98] text-white text-xs sm:text-sm font-bold shadow-sm transition-all whitespace-nowrap">
              <span class="truncate">Open Spreadsheet</span>
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
            <button onclick="openCareDayModal('${today}')" class="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0">
              Plan Today
            </button>
            <button onclick="openHomeCareDatePicker()" title="Pick a future date to plan" class="p-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 transition-colors shrink-0">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>
            <input id="home-care-date-input" type="date" class="sr-only" onchange="if(this.value){ jumpToCareDate(this.value, true); this.value=''; }" />
          </div>
        </div>
      </div>

      <!-- TODAY & TOMORROW CHILDCARE SNAPSHOT -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${renderHomeCareDayCard('Today', today)}
        ${renderHomeCareDayCard('Tomorrow', tomorrow)}
      </div>

      <!-- QUICK FOCUS ROW -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <!-- Upcoming Betreuungsplan (Next 5 Days) -->
        <div class="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
          <div class="flex items-center justify-between mb-3.5">
            <div>
              <h3 class="text-base font-extrabold text-slate-900">Next 5 Days</h3>
              <p class="text-xs text-slate-500">Tap any day to edit assignments</p>
            </div>
            <button onclick="switchView('careplan')" class="text-xs font-bold text-teal-700 hover:underline">
              Full plan →
            </button>
          </div>
          <div class="divide-y divide-slate-100">
            ${next5Dates.map(ds => {
              const day = getCareDay(ds);
              const wk = isWeekendDate(ds);
              const isToday = ds === today;
              const filled = cols.filter(c => !!day[c.id]).length;
              return `
                <button onclick="openCareDayModal('${ds}')" class="w-full py-2.5 px-2 -mx-2 rounded-xl hover:bg-slate-50 flex items-center justify-between gap-2 text-left transition-colors">
                  <div class="flex items-center gap-2.5 min-w-0 shrink-0">
                    <span class="w-8 text-center py-1 rounded-lg text-[11px] font-extrabold ${isToday ? 'bg-indigo-600 text-white' : wk ? 'bg-slate-200 text-slate-600' : 'bg-slate-100 text-slate-700'}">
                      ${getWeekdayShortDE(ds)}
                    </span>
                    <div>
                      <div class="text-xs font-bold text-slate-800">${formatDateDE(ds)}${isToday ? ' · Today' : ''}</div>
                      ${day.notes ? `<div class="text-[11px] text-slate-400 truncate max-w-[160px]">${escapeHtml(day.notes)}</div>` : ''}
                    </div>
                  </div>
                  <div class="flex items-center gap-1 flex-wrap justify-end">
                    ${cols.slice(0, 3).map(col => {
                      const p = getCarePerson(day[col.id]);
                      if (!p) return `<span class="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-400 text-[10px] font-semibold" title="${escapeHtml(col.label)}: Unassigned">—</span>`;
                      const pc = getCarePillColor(p.color);
                      return `<span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold" style="background:${pc.bg};color:${pc.text}" title="${escapeHtml(col.label)}: ${escapeHtml(p.name)}">${escapeHtml(p.name.split('-')[0])}</span>`;
                    }).join('')}
                    <span class="text-[10px] font-bold ml-1 ${filled === cols.length ? 'text-emerald-600' : 'text-slate-400'}">${filled}/${cols.length}</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Focus Tasks (Urgent / Overdue) -->
        <div class="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
          <div class="flex items-center justify-between mb-3.5">
            <div>
              <h3 class="text-base font-extrabold text-slate-900">Focus Tasks</h3>
              <p class="text-xs text-slate-500">Top overdue &amp; high-priority tickets</p>
            </div>
            <button onclick="switchView('board')" class="text-xs font-bold text-indigo-600 hover:underline">
              Full board →
            </button>
          </div>
          ${focusTickets.length ? `
            <div class="divide-y divide-slate-100">
              ${focusTickets.map(t => {
                const u = getUser(t.assigneeId);
                const uc = getUserColor(u);
                const due = formatDueDate(t.dueDate, t.status);
                const blocked = isTicketBlocked(t);
                return `
                  <button onclick="openTicketModal({ id: '${t.id}' })" class="w-full py-2.5 px-2 -mx-2 rounded-xl hover:bg-slate-50 flex items-center justify-between gap-3 text-left transition-colors">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="w-1.5 h-8 rounded-full shrink-0" style="background:${uc.hex}"></span>
                      <div class="min-w-0">
                        <div class="flex items-center gap-1.5">
                          <span class="text-[10px] font-bold text-slate-400">${t.id}</span>
                          ${blocked ? `<span class="px-1 py-0.5 rounded bg-red-100 text-red-700 text-[9px] font-bold">Blocked</span>` : ''}
                        </div>
                        <div class="text-sm font-semibold text-slate-800 truncate">${escapeHtml(t.title)}</div>
                      </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      ${due ? `<span class="hidden sm:inline px-1.5 py-0.5 rounded-md text-[10px] border ${due.cls}">${due.label}</span>` : ''}
                      <span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${getPriorityStyle(t.priority)}">${t.priority}</span>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          ` : `
            <div class="py-8 text-center text-sm text-slate-400 font-medium">
              All caught up! No open focus tasks.
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

function renderHomeCareDayCard(heading, dateStr) {
  const day = getCareDay(dateStr);
  const cols = state.carePlan.columns;
  const wk = isWeekendDate(dateStr);
  const isToday = heading === 'Today';
  const openCount = wk ? 0 : cols.filter(c => !day[c.id]).length;

  return `
    <div class="bg-white border ${isToday ? 'border-indigo-200' : 'border-slate-200'} rounded-3xl p-4 sm:p-5 shadow-sm">
      <div class="flex items-center justify-between gap-2 mb-3">
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wide ${isToday ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'}">
            ${heading}
          </span>
          <span class="text-sm font-bold text-slate-800">${getWeekdayShortDE(dateStr)} ${formatDateDE(dateStr)}</span>
          ${wk ? `<span class="text-[10px] font-semibold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">Weekend</span>` : ''}
        </div>
        <button onclick="openCareDayModal('${dateStr}')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors">
          Edit
        </button>
      </div>

      <div class="grid grid-cols-2 gap-2">
        ${cols.map(col => {
          const person = getCarePerson(day[col.id]);
          const pc = person ? getCarePillColor(person.color) : null;
          return `
            <div class="rounded-xl border border-slate-100 bg-slate-50/80 px-2.5 py-2 flex flex-col gap-1">
              <span class="text-[10px] font-bold uppercase tracking-wide text-slate-400 truncate">${escapeHtml(col.label)}</span>
              ${person ? `
                <span class="inline-flex items-center self-start px-2 py-0.5 rounded-full text-xs font-bold shadow-xs" style="background:${pc.bg};color:${pc.text}">
                  ${escapeHtml(person.name)}
                </span>
              ` : `
                <span class="inline-flex items-center self-start px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-200/70 text-slate-500">
                  Unassigned
                </span>
              `}
            </div>
          `;
        }).join('')}
      </div>

      ${day.notes ? `
        <div class="mt-2.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200/70 text-xs text-amber-900 font-medium">
          📝 ${escapeHtml(day.notes)}
        </div>
      ` : openCount > 0 ? `
        <div class="mt-2.5 text-[11px] font-semibold text-amber-600">
          ${openCount} slot${openCount === 1 ? '' : 's'} still unassigned
        </div>
      ` : ''}
    </div>
  `;
}

function openHomeCareDatePicker() {
  const input = document.getElementById('home-care-date-input');
  if (!input) return;
  if (typeof input.showPicker === 'function') {
    input.showPicker();
  } else {
    input.click();
  }
}
