/* =========================================================================
 * BETREUUNGSPLAN (SPREADSHEET-LIKE DAILY CARE ORGANIZER)
 * ========================================================================= */
const careUI = {
  mode: 'month', // 'month' | 'week' | 'upcoming'
  year: new Date().getFullYear(),
  month: new Date().getMonth(), // 0-11
  anchorDate: todayDateStr(),
  dayFilter: 'all', // 'all' | 'weekdays' | 'gaps'
  showSummaryDetails: false,
  flashDate: null,
};

function getVisibleCareDates() {
  if (careUI.mode === 'week') {
    return getWeekDaysFrom(careUI.anchorDate);
  }
  if (careUI.mode === 'upcoming') {
    const start = todayDateStr();
    return Array.from({ length: 31 }, (_, i) => offsetDate(i, start));
  }
  return getMonthDays(careUI.year, careUI.month);
}

function getCarePeriodLabel() {
  if (careUI.mode === 'week') {
    const days = getWeekDaysFrom(careUI.anchorDate);
    return `${formatShortDateDE(days[0])} – ${formatDateDE(days[6])}`;
  }
  if (careUI.mode === 'upcoming') {
    const start = todayDateStr();
    const end = offsetDate(30, start);
    return `Next 31 Days (${formatShortDateDE(start)} – ${formatShortDateDE(end)})`;
  }
  return `${MONTHS_DE[careUI.month]} ${careUI.year}`;
}

function renderCarePlan() {
  const container = document.getElementById('careplan-container');
  if (!container) return;

  const cp = state.carePlan;
  const cols = cp.columns;
  const people = cp.people;
  const today = todayDateStr();

  const allDates = getVisibleCareDates();
  const filteredDates = allDates.filter(ds => {
    const wk = isWeekendDate(ds);
    if (careUI.dayFilter === 'weekdays' && wk) return false;
    if (careUI.dayFilter === 'gaps') {
      if (wk) return false;
      const day = getCareDay(ds);
      return cols.some(col => !day[col.id]);
    }
    return true;
  });

  // Compute summary stats across the visible period
  let weekdayTotal = 0;
  let weekdayFilled = 0;
  const personCounts = {};
  people.forEach(p => {
    personCounts[p.id] = { total: 0, byCol: {} };
    cols.forEach(c => { personCounts[p.id].byCol[c.id] = 0; });
  });

  allDates.forEach(ds => {
    const wk = isWeekendDate(ds);
    const day = getCareDay(ds);
    cols.forEach(col => {
      const pid = day[col.id];
      if (!wk) {
        weekdayTotal++;
        if (pid) weekdayFilled++;
      }
      if (pid && personCounts[pid]) {
        personCounts[pid].total++;
        personCounts[pid].byCol[col.id]++;
      }
    });
  });

  const openGapsCount = weekdayTotal - weekdayFilled;
  const pct = weekdayTotal ? Math.round((weekdayFilled / weekdayTotal) * 100) : 0;

  container.innerHTML = `
    <div class="space-y-4 view-enter">
      <!-- Top Title & Primary Actions -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 flex-wrap">
            <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
              Betreuungsplan ${escapeHtml(cp.childName)}
            </h2>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${openGapsCount === 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}">
              ${openGapsCount === 0 ? 'Fully planned' : `${openGapsCount} open weekday slot${openGapsCount === 1 ? '' : 's'}`}
            </span>
          </div>
          <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
            Assign who handles each job for every day. Changes sync instantly across family phones.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 no-print">
          <!-- Jump / Plan Date Picker -->
          <div class="flex items-center bg-white border border-slate-300 rounded-xl overflow-hidden shadow-xs">
            <input id="care-jump-date" type="date" value="${careUI.anchorDate}"
              class="px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-700 outline-none bg-transparent"
              onchange="careUI.anchorDate = this.value || todayDateStr();" />
            <button onclick="jumpToCareDate(document.getElementById('care-jump-date').value, false)"
              title="Jump to date in table"
              class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 border-l border-slate-200 text-xs font-bold text-slate-700 transition-colors">
              Jump
            </button>
            <button onclick="openCareDayModal(document.getElementById('care-jump-date').value || todayDateStr())"
              class="px-2.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-xs font-bold text-white transition-colors">
              Plan Day
            </button>
          </div>

          <button onclick="openCareFillModal()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs sm:text-sm font-bold text-slate-700 shadow-xs transition-colors">
            <svg class="w-4 h-4 text-teal-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Fill Range
          </button>

          <button onclick="openCareSettingsModal()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs sm:text-sm font-bold text-slate-700 shadow-xs transition-colors">
            <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
            Configure
          </button>

          <button onclick="exportCarePlanCSV()" title="Export visible period as CSV" class="p-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 shadow-xs transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Navigation & Filter Toolbar -->
      <div class="bg-white border border-slate-200 rounded-2xl p-2.5 sm:p-3 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-2.5 no-print">
        <!-- Prev / Period Label / Next / Today -->
        <div class="flex items-center gap-1.5 flex-wrap">
          <button onclick="shiftCarePeriod(-1)" class="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors" title="Previous" ${careUI.mode === 'upcoming' ? 'disabled' : ''}>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span class="min-w-[155px] text-center text-sm sm:text-base font-extrabold text-slate-800 px-2">
            ${escapeHtml(getCarePeriodLabel())}
          </span>
          <button onclick="shiftCarePeriod(1)" class="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors" title="Next" ${careUI.mode === 'upcoming' ? 'disabled' : ''}>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <button onclick="goCareToday()" class="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors ml-1">
            Today
          </button>
        </div>

        <!-- Mode & Day Filter Switchers -->
        <div class="flex items-center gap-2 flex-wrap">
          <div class="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
            ${[
              { id: 'month', label: 'Month' },
              { id: 'week', label: 'Week' },
              { id: 'upcoming', label: 'Next 31d' }
            ].map(m => `
              <button onclick="setCareMode('${m.id}')" class="px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${careUI.mode === m.id ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'}">
                ${m.label}
              </button>
            `).join('')}
          </div>

          <div class="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
            ${[
              { id: 'all', label: 'All' },
              { id: 'weekdays', label: 'Weekdays' },
              { id: 'gaps', label: 'Gaps' }
            ].map(f => `
              <button onclick="setCareDayFilter('${f.id}')" class="px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${careUI.dayFilter === f.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}">
                ${f.label}
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Summary / Übersicht & Personen Strip -->
      <div class="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-xs">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mr-1">Übersicht:</span>
            ${people.map(p => {
              const pc = getCarePillColor(p.color);
              const count = personCounts[p.id]?.total || 0;
              return `
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold shadow-xs" style="background:${pc.bg};color:${pc.text}">
                  ${escapeHtml(p.name)}
                  <span class="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold" style="background:rgba(255,255,255,0.28);color:${pc.text}">${count}</span>
                </span>
              `;
            }).join('')}
          </div>
          <div class="flex items-center gap-3">
            <div class="hidden sm:flex items-center gap-2">
              <div class="w-24 h-2 rounded-full bg-slate-200 overflow-hidden">
                <div class="h-full rounded-full ${pct === 100 ? 'bg-emerald-500' : 'bg-teal-500'}" style="width:${pct}%"></div>
              </div>
              <span class="text-xs font-bold text-slate-600">${weekdayFilled}/${weekdayTotal}</span>
            </div>
            <button onclick="toggleCareSummaryDetails()" class="text-xs font-bold text-teal-700 hover:underline no-print">
              ${careUI.showSummaryDetails ? 'Hide breakdown' : 'Details'}
            </button>
          </div>
        </div>

        ${careUI.showSummaryDetails ? `
          <div class="mt-3 pt-3 border-t border-slate-100 overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead>
                <tr class="text-slate-400 uppercase tracking-wider">
                  <th class="py-1 pr-3 font-bold">Person</th>
                  ${cols.map(c => `<th class="py-1 px-2 font-bold text-center">${escapeHtml(c.label)}</th>`).join('')}
                  <th class="py-1 pl-2 font-bold text-right">Total</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${people.map(p => {
                  const pc = getCarePillColor(p.color);
                  const stats = personCounts[p.id];
                  return `
                    <tr>
                      <td class="py-1.5 pr-3">
                        <span class="inline-flex px-2 py-0.5 rounded-full font-bold" style="background:${pc.bg};color:${pc.text}">${escapeHtml(p.name)}</span>
                      </td>
                      ${cols.map(c => `<td class="py-1.5 px-2 text-center font-semibold text-slate-700">${stats.byCol[c.id]}</td>`).join('')}
                      <td class="py-1.5 pl-2 text-right font-extrabold text-slate-900">${stats.total}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}
      </div>

      <!-- SPREADSHEET GRID -->
      <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div class="overflow-x-auto max-h-[70vh] overflow-y-auto">
          <table class="care-table w-full min-w-[700px] text-left">
            <thead>
              <tr class="bg-slate-100 text-slate-700 border-b border-slate-200">
                <th class="care-sticky-col care-sticky-shadow bg-slate-100 border-b border-r border-slate-200 px-2.5 py-2.5 text-xs font-extrabold whitespace-nowrap w-[134px]">
                  Datum &nbsp;<span class="text-slate-400 font-semibold">Tag</span>
                </th>
                ${cols.map(col => `
                  <th class="bg-slate-100 border-b border-r border-slate-200 px-2 py-2.5 text-xs font-extrabold whitespace-nowrap min-w-[130px]">
                    ${escapeHtml(col.label)}
                  </th>
                `).join('')}
                <th class="bg-slate-100 border-b border-slate-200 px-3 py-2.5 text-xs font-extrabold whitespace-nowrap min-w-[180px]">
                  Notizen / Besonderheiten
                </th>
              </tr>
            </thead>
            <tbody>
              ${filteredDates.length ? filteredDates.map(ds => renderCareRow(ds, today, cols, people)).join('') : `
                <tr>
                  <td colspan="${cols.length + 2}" class="py-10 text-center text-sm text-slate-400 font-medium">
                    ${careUI.dayFilter === 'gaps'
                      ? 'Every weekday in this period is fully assigned! 🎉'
                      : 'No days match the current filter.'}
                  </td>
                </tr>
              `}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Quick Month Tabs (mirrors spreadsheet bottom tabs!) -->
      <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 no-print">
        <button onclick="jumpToCareMonth(${careUI.year - 1}, 11)"
          title="Previous year"
          class="shrink-0 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors">
          ‹ ${careUI.year - 1}
        </button>
        ${Array.from({ length: 12 }, (_, idx) => {
          const d = new Date(careUI.year, idx, 1);
          const isActive = careUI.mode === 'month' && careUI.month === idx;
          return `
            <button onclick="jumpToCareMonth(${careUI.year}, ${idx})"
              class="shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${isActive
                ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
              ${MONTHS_DE[idx].slice(0, 3)} ${String(d.getFullYear()).slice(2)}
            </button>
          `;
        }).join('')}
        <button onclick="jumpToCareMonth(${careUI.year + 1}, 0)"
          title="Next year"
          class="shrink-0 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors">
          ${careUI.year + 1} ›
        </button>
      </div>
    </div>
  `;

  if (careUI.flashDate) {
    const targetDate = careUI.flashDate;
    careUI.flashDate = null;
    requestAnimationFrame(() => {
      const row = document.getElementById(`care-row-${targetDate}`);
      if (row) {
        row.scrollIntoView({ behavior: 'smooth', block: 'center' });
        row.classList.remove('care-row-flash');
        void row.offsetWidth;
        row.classList.add('care-row-flash');
      }
    });
  }
}

function renderCareRow(ds, today, cols, people) {
  const wk = isWeekendDate(ds);
  const isToday = ds === today;
  const isPast = ds < today;
  const day = getCareDay(ds);
  const wd = getWeekdayShortDE(ds);

  const rowBg = isToday
    ? 'bg-indigo-50/70'
    : wk
      ? 'bg-slate-200/55'
      : 'bg-white hover:bg-slate-50/80';

  const stickyBg = isToday
    ? 'bg-indigo-50'
    : wk
      ? 'bg-[#e6e9ee]'
      : 'bg-white';

  return `
    <tr id="care-row-${ds}" class="${rowBg} ${isPast && !isToday ? 'opacity-80' : ''} transition-colors">
      <!-- Sticky Datum + Wochentag Cell -->
      <td class="care-sticky-col care-sticky-shadow ${stickyBg} border-b border-r border-slate-200/90 px-3 py-1.5 whitespace-nowrap ${isToday ? 'border-l-4 border-l-indigo-600' : ''}">
        <button onclick="openCareDayModal('${ds}')" title="Open day editor" class="flex items-center justify-between w-full gap-2 text-left group">
          <div class="flex items-center gap-1.5">
            <span class="text-xs font-bold tabular-nums ${isToday ? 'text-indigo-700' : 'text-slate-800'} group-hover:text-teal-700">
              ${formatDateDE(ds)}
            </span>
          </div>
          <span class="flex items-center gap-1">
            ${isToday ? `<span class="px-1 py-0.5 rounded bg-indigo-600 text-white text-[9px] font-extrabold leading-none">HEUTE</span>` : ''}
            <span class="text-xs font-bold w-5 text-right ${wk ? 'text-slate-500' : 'text-slate-600'}">${wd}</span>
          </span>
        </button>
      </td>

      <!-- Assignment Pill Dropdown Cells -->
      ${cols.map(col => {
        const selectedId = day[col.id] || '';
        const person = getCarePerson(selectedId);
        const pc = person ? getCarePillColor(person.color) : null;
        const styleAttr = pc
          ? `background-color:${pc.bg};color:${pc.text};border-color:${pc.border};`
          : `background-color:${wk ? '#d8dde5' : '#e5e7eb'};color:#64748b;border-color:transparent;`;

        return `
          <td class="border-b border-r border-slate-200/80 px-2 py-1.5 align-middle">
            <select
              aria-label="${escapeHtml(col.label)} on ${formatDateDE(ds)}"
              onchange="setCareCell('${ds}', '${col.id}', this.value)"
              style="${styleAttr}"
              class="pill-select w-full rounded-full px-3 py-1 text-xs font-bold border shadow-xs">
              <option value="" style="background:#ffffff;color:#64748b;">—</option>
              ${people.map(p => `
                <option value="${p.id}" ${p.id === selectedId ? 'selected' : ''} style="background:#ffffff;color:#0f172a;">
                  ${escapeHtml(p.name)}
                </option>
              `).join('')}
            </select>
          </td>
        `;
      }).join('')}

      <!-- Inline Notes Cell -->
      <td class="border-b border-slate-200/80 p-0 align-middle">
        <input type="text"
          data-care-note="${ds}"
          value="${escapeHtml(day.notes || '')}"
          placeholder="${wk ? '' : 'Add note...'}"
          onchange="setCareNote('${ds}', this.value)"
          onkeydown="if(event.key==='Enter'){this.blur();}"
          class="care-note-input w-full px-3 py-2 text-xs font-medium text-slate-700 placeholder:text-slate-300" />
      </td>
    </tr>
  `;
}

/* =========================================================================
 * CARE PLAN ACTIONS
 * ========================================================================= */
function setCareCell(dateStr, colId, personId) {
  const existing = { ...getCareDay(dateStr) };
  existing[colId] = personId || '';
  if (typeof existing.notes !== 'string') existing.notes = '';
  saveCareDay(dateStr, existing);
  renderCarePlan();
  if (state.currentView === 'home') renderHome();
}

function setCareNote(dateStr, value) {
  const trimmed = value.trim();
  const existing = { ...getCareDay(dateStr) };
  if ((existing.notes || '') === trimmed) return;
  existing.notes = trimmed;
  saveCareDay(dateStr, existing);
  showToast(`Note saved for ${formatShortDateDE(dateStr)}`);
}

function shiftCarePeriod(delta) {
  if (careUI.mode === 'month') {
    const d = new Date(careUI.year, careUI.month + delta, 1);
    careUI.year = d.getFullYear();
    careUI.month = d.getMonth();
  } else if (careUI.mode === 'week') {
    careUI.anchorDate = offsetDate(delta * 7, careUI.anchorDate);
  }
  renderCarePlan();
}

function goCareToday() {
  const now = new Date();
  careUI.year = now.getFullYear();
  careUI.month = now.getMonth();
  careUI.anchorDate = todayDateStr();
  careUI.flashDate = todayDateStr();
  renderCarePlan();
}

function setCareMode(mode) {
  careUI.mode = mode;
  renderCarePlan();
}

function setCareDayFilter(filter) {
  careUI.dayFilter = filter;
  renderCarePlan();
}

function toggleCareSummaryDetails() {
  careUI.showSummaryDetails = !careUI.showSummaryDetails;
  renderCarePlan();
}

function jumpToCareMonth(year, monthIndex) {
  careUI.mode = 'month';
  careUI.year = year;
  careUI.month = monthIndex;
  renderCarePlan();
}

function jumpToCareDate(dateStr, openEditor = false) {
  if (!dateStr) return;
  const d = parseDateStr(dateStr);
  careUI.mode = 'month';
  careUI.year = d.getFullYear();
  careUI.month = d.getMonth();
  careUI.anchorDate = dateStr;
  careUI.dayFilter = 'all';
  careUI.flashDate = dateStr;
  if (state.currentView !== 'careplan') {
    switchView('careplan');
  } else {
    renderCarePlan();
  }
  if (openEditor) {
    setTimeout(() => openCareDayModal(dateStr), 120);
  }
}

/* =========================================================================
 * DAY EDITOR MODAL (GREAT FOR MOBILE & FUTURE DATE PLANNING)
 * ========================================================================= */
function openCareDayModal(dateStr) {
  const ds = dateStr || todayDateStr();
  const modal = document.getElementById('care-day-modal');
  const day = getCareDay(ds);
  const cols = state.carePlan.columns;
  const people = state.carePlan.people;

  document.getElementById('care-day-date').value = ds;
  document.getElementById('care-day-heading').textContent = `${getWeekdayShortDE(ds)} · ${formatDateDE(ds)}`;
  document.getElementById('care-day-notes').value = day.notes || '';
  document.getElementById('care-day-weekend-badge').classList.toggle('hidden', !isWeekendDate(ds));

  const fieldsEl = document.getElementById('care-day-fields');
  fieldsEl.innerHTML = cols.map(col => {
    const selectedId = day[col.id] || '';
    return `
      <div>
        <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">${escapeHtml(col.label)}</label>
        <div class="flex flex-wrap gap-1.5" data-day-col="${col.id}">
          <input type="hidden" id="care-day-val-${col.id}" value="${escapeHtml(selectedId)}" />
          <button type="button" onclick="pickCareDayChip('${col.id}', '')"
            data-chip-person=""
            class="px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${!selectedId ? 'bg-slate-800 text-white border-slate-800 shadow-xs' : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'}">
            — None
          </button>
          ${people.map(p => {
            const pc = getCarePillColor(p.color);
            const active = p.id === selectedId;
            return `
              <button type="button" onclick="pickCareDayChip('${col.id}', '${p.id}')"
                data-chip-person="${p.id}"
                data-bg="${pc.bg}" data-text="${pc.text}" data-border="${pc.border}"
                style="${active ? `background:${pc.bg};color:${pc.text};border-color:${pc.border};box-shadow:0 0 0 2px ${pc.border}40;` : ''}"
                class="px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${active ? '' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}">
                ${escapeHtml(p.name)}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');

  modal.classList.remove('hidden');
}

function closeCareDayModal() {
  document.getElementById('care-day-modal').classList.add('hidden');
}

function onCareDayDateChange(newDateStr) {
  if (!newDateStr) return;
  openCareDayModal(newDateStr);
}

function pickCareDayChip(colId, personId) {
  const input = document.getElementById(`care-day-val-${colId}`);
  if (input) input.value = personId;
  const group = document.querySelector(`[data-day-col="${colId}"]`);
  if (!group) return;

  group.querySelectorAll('button[data-chip-person]').forEach(btn => {
    const pid = btn.getAttribute('data-chip-person');
    const active = pid === personId;
    if (!pid) {
      btn.className = `px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${active ? 'bg-slate-800 text-white border-slate-800 shadow-xs' : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'}`;
      btn.removeAttribute('style');
    } else if (active) {
      btn.className = 'px-3 py-1.5 rounded-full text-xs font-bold border transition-all';
      btn.style.cssText = `background:${btn.dataset.bg};color:${btn.dataset.text};border-color:${btn.dataset.border};box-shadow:0 0 0 2px ${btn.dataset.border}40;`;
    } else {
      btn.className = 'px-3 py-1.5 rounded-full text-xs font-bold border transition-all bg-white text-slate-700 border-slate-300 hover:bg-slate-50';
      btn.removeAttribute('style');
    }
  });
}

function copyPreviousCareDay(weekdaysOnly = false) {
  const ds = document.getElementById('care-day-date').value;
  if (!ds) return;
  let prev = offsetDate(-1, ds);
  if (weekdaysOnly) {
    let guard = 0;
    while (isWeekendDate(prev) && guard < 7) {
      prev = offsetDate(-1, prev);
      guard++;
    }
  }
  const prevData = getCareDay(prev);
  state.carePlan.columns.forEach(col => {
    pickCareDayChip(col.id, prevData[col.id] || '');
  });
  if (prevData.notes && !document.getElementById('care-day-notes').value) {
    document.getElementById('care-day-notes').value = prevData.notes;
  }
  showToast(`Copied from ${getWeekdayShortDE(prev)} ${formatShortDateDE(prev)}`);
}

function clearCareDayForm() {
  state.carePlan.columns.forEach(col => pickCareDayChip(col.id, ''));
  document.getElementById('care-day-notes').value = '';
}

function saveCareDayModal(e) {
  e.preventDefault();
  const ds = document.getElementById('care-day-date').value;
  if (!ds) return;
  const dayData = { ...getCareDay(ds) };
  state.carePlan.columns.forEach(col => {
    const val = document.getElementById(`care-day-val-${col.id}`)?.value || '';
    dayData[col.id] = val;
  });
  dayData.notes = document.getElementById('care-day-notes').value.trim();

  saveCareDay(ds, dayData);
  closeCareDayModal();
  const d = parseDateStr(ds);
  careUI.year = d.getFullYear();
  careUI.month = d.getMonth();
  careUI.anchorDate = ds;
  careUI.flashDate = ds;
  renderAll();
  showToast(`Saved ${getWeekdayShortDE(ds)} ${formatDateDE(ds)}`);
}

/* =========================================================================
 * FILL RANGE / WEEKLY TEMPLATE MODAL
 * ========================================================================= */
function openCareFillModal() {
  const modal = document.getElementById('care-fill-modal');
  const start = todayDateStr();
  document.getElementById('fill-from').value = start;
  document.getElementById('fill-to').value = offsetDate(13, start);
  document.getElementById('fill-only-empty').checked = true;

  // Populate duty selectors
  const colsEl = document.getElementById('fill-columns-list');
  const people = state.carePlan.people;
  colsEl.innerHTML = state.carePlan.columns.map(col => `
    <div class="flex items-center justify-between gap-3">
      <label class="text-xs font-bold text-slate-700 w-36 truncate">${escapeHtml(col.label)}</label>
      <select id="fill-col-${col.id}" class="flex-1 px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-teal-500">
        <option value="__SKIP__">(Keep unchanged)</option>
        <option value="__CLEAR__">— Clear slot</option>
        ${people.map(p => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('')}
      </select>
    </div>
  `).join('');

  modal.classList.remove('hidden');
}

function closeCareFillModal() {
  document.getElementById('care-fill-modal').classList.add('hidden');
}

function applyCareFill(e) {
  e.preventDefault();
  const fromStr = document.getElementById('fill-from').value;
  const toStr = document.getElementById('fill-to').value;
  if (!fromStr || !toStr || toStr < fromStr) {
    showToast('Please choose a valid date range');
    return;
  }

  const selectedWeekdays = Array.from(document.querySelectorAll('.fill-weekday-cb:checked')).map(cb => Number(cb.value));
  if (!selectedWeekdays.length) {
    showToast('Select at least one weekday');
    return;
  }

  const onlyEmpty = document.getElementById('fill-only-empty').checked;
  const actions = {};
  let hasAction = false;
  state.carePlan.columns.forEach(col => {
    const val = document.getElementById(`fill-col-${col.id}`)?.value || '__SKIP__';
    if (val !== '__SKIP__') {
      actions[col.id] = val;
      hasAction = true;
    }
  });
  if (!hasAction) {
    showToast('Choose at least one duty to assign');
    return;
  }

  const daysPatch = {};
  let cursor = fromStr;
  let updatedDays = 0;
  let guard = 0;
  while (cursor <= toStr && guard < 370) {
    const wd = parseDateStr(cursor).getDay();
    if (selectedWeekdays.includes(wd)) {
      const existing = { ...getCareDay(cursor) };
      let changed = false;
      Object.entries(actions).forEach(([colId, val]) => {
        if (val === '__CLEAR__') {
          if (existing[colId]) {
            existing[colId] = '';
            changed = true;
          }
        } else {
          if (!onlyEmpty || !existing[colId]) {
            existing[colId] = val;
            changed = true;
          }
        }
      });
      if (changed) {
        if (typeof existing.notes !== 'string') existing.notes = '';
        daysPatch[cursor] = existing;
        updatedDays++;
      }
    }
    cursor = offsetDate(1, cursor);
    guard++;
  }

  if (updatedDays > 0) {
    saveCareDaysBatch(daysPatch);
    showToast(`Updated ${updatedDays} day${updatedDays === 1 ? '' : 's'}`);
  } else {
    showToast('No matching slots needed updating');
  }
  closeCareFillModal();
  renderAll();
}

/* =========================================================================
 * BETREUUNGSPLAN SETTINGS MODAL (CHILD, PEOPLE & COLUMNS)
 * ========================================================================= */
function openCareSettingsModal() {
  document.getElementById('care-setting-child').value = state.carePlan.childName;
  renderCareSettingsLists();
  document.getElementById('care-settings-modal').classList.remove('hidden');
}

function closeCareSettingsModal() {
  document.getElementById('care-settings-modal').classList.add('hidden');
}

function renderCareSettingsLists() {
  const peopleEl = document.getElementById('care-settings-people');
  peopleEl.innerHTML = state.carePlan.people.map(p => {
    const pc = getCarePillColor(p.color);
    return `
      <div class="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2">
        <span class="w-4 h-4 rounded-full shrink-0 border" style="background:${pc.bg};border-color:${pc.border}"></span>
        <input type="text" value="${escapeHtml(p.name)}"
          onchange="renameCarePerson('${p.id}', this.value)"
          class="flex-1 min-w-0 px-2 py-1 text-sm font-semibold bg-white border border-slate-200 rounded-lg outline-none focus:border-teal-500" />
        <select onchange="recolorCarePerson('${p.id}', this.value)"
          class="px-2 py-1 text-xs font-semibold bg-white border border-slate-200 rounded-lg outline-none">
          ${CARE_PILL_COLORS.map(c => `<option value="${c.key}" ${c.key === p.color ? 'selected' : ''}>${c.label}</option>`).join('')}
        </select>
        ${state.carePlan.people.length > 1 ? `
          <button type="button" onclick="removeCarePerson('${p.id}')" title="Remove person" class="p-1 text-slate-400 hover:text-rose-600">✕</button>
        ` : ''}
      </div>
    `;
  }).join('');

  const colsEl = document.getElementById('care-settings-columns');
  colsEl.innerHTML = state.carePlan.columns.map((c, idx) => `
    <div class="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2">
      <div class="flex flex-col">
        <button type="button" onclick="moveCareColumn('${c.id}', -1)" ${idx === 0 ? 'disabled' : ''} class="text-[10px] leading-none text-slate-400 hover:text-slate-700 disabled:opacity-30">▲</button>
        <button type="button" onclick="moveCareColumn('${c.id}', 1)" ${idx === state.carePlan.columns.length - 1 ? 'disabled' : ''} class="text-[10px] leading-none text-slate-400 hover:text-slate-700 disabled:opacity-30">▼</button>
      </div>
      <input type="text" value="${escapeHtml(c.label)}"
        onchange="renameCareColumn('${c.id}', this.value)"
        class="flex-1 min-w-0 px-2 py-1 text-sm font-semibold bg-white border border-slate-200 rounded-lg outline-none focus:border-teal-500" />
      ${state.carePlan.columns.length > 1 ? `
        <button type="button" onclick="removeCareColumn('${c.id}')" title="Remove column" class="p-1 text-slate-400 hover:text-rose-600">✕</button>
      ` : ''}
    </div>
  `).join('');
}

function saveCareChildName(val) {
  const name = val.trim();
  if (!name) return;
  state.carePlan.childName = name;
  saveCarePlanConfig();
  renderAll();
}

function addCarePerson() {
  const input = document.getElementById('new-care-person-name');
  const name = input.value.trim();
  if (!name) return;
  const color = CARE_PILL_COLORS[state.carePlan.people.length % CARE_PILL_COLORS.length].key;
  state.carePlan.people.push({ id: 'cp_' + Date.now(), name, color });
  input.value = '';
  saveCarePlanConfig();
  renderCareSettingsLists();
  renderAll();
  showToast(`${name} added to Betreuungsplan`);
}

function renameCarePerson(id, newName) {
  const p = getCarePerson(id);
  if (!p || !newName.trim()) return;
  p.name = newName.trim();
  saveCarePlanConfig();
  renderAll();
}

function recolorCarePerson(id, colorKey) {
  const p = getCarePerson(id);
  if (!p) return;
  p.color = colorKey;
  saveCarePlanConfig();
  renderCareSettingsLists();
  renderAll();
}

function removeCarePerson(id) {
  if (state.carePlan.people.length <= 1) return;
  state.carePlan.people = state.carePlan.people.filter(p => p.id !== id);
  saveCarePlanConfig();
  renderCareSettingsLists();
  renderAll();
}

function importBoardUsersToCare() {
  let added = 0;
  state.users.forEach(u => {
    const exists = state.carePlan.people.some(p => p.name.toLowerCase() === u.name.toLowerCase());
    if (!exists) {
      const color = CARE_PILL_COLORS.some(c => c.key === u.color)
        ? u.color
        : CARE_PILL_COLORS[state.carePlan.people.length % CARE_PILL_COLORS.length].key;
      state.carePlan.people.push({ id: 'cp_' + u.id + '_' + Date.now(), name: u.name, color });
      added++;
    }
  });
  if (added > 0) {
    saveCarePlanConfig();
    renderCareSettingsLists();
    renderAll();
    showToast(`Imported ${added} profile${added === 1 ? '' : 's'}`);
  } else {
    showToast('All FamilyBoard profiles are already included');
  }
}

function addCareColumn() {
  const input = document.getElementById('new-care-col-name');
  const label = input.value.trim();
  if (!label) return;
  state.carePlan.columns.push({ id: 'col_' + Date.now(), label, shortLabel: label });
  input.value = '';
  saveCarePlanConfig();
  renderCareSettingsLists();
  renderAll();
  showToast(`Column "${label}" added`);
}

function renameCareColumn(id, label) {
  const col = state.carePlan.columns.find(c => c.id === id);
  if (!col || !label.trim()) return;
  col.label = label.trim();
  saveCarePlanConfig();
  renderAll();
}

function moveCareColumn(id, dir) {
  const cols = state.carePlan.columns;
  const idx = cols.findIndex(c => c.id === id);
  const next = idx + dir;
  if (idx < 0 || next < 0 || next >= cols.length) return;
  [cols[idx], cols[next]] = [cols[next], cols[idx]];
  saveCarePlanConfig();
  renderCareSettingsLists();
  renderAll();
}

function removeCareColumn(id) {
  if (state.carePlan.columns.length <= 1) return;
  state.carePlan.columns = state.carePlan.columns.filter(c => c.id !== id);
  saveCarePlanConfig();
  renderCareSettingsLists();
  renderAll();
}

/* =========================================================================
 * CSV EXPORT
 * ========================================================================= */
function exportCarePlanCSV() {
  const cp = state.carePlan;
  const dates = getVisibleCareDates();
  const headers = ['Datum', 'Wochentag', ...cp.columns.map(c => c.label), 'Notizen / Besonderheiten'];
  const csvEsc = (v) => `"${String(v || '').replace(/"/g, '""')}"`;

  const rows = [headers.map(csvEsc).join(',')];
  dates.forEach(ds => {
    const day = getCareDay(ds);
    const cols = cp.columns.map(c => getCarePerson(day[c.id])?.name || '');
    rows.push([formatDateDE(ds), getWeekdayShortDE(ds), ...cols, day.notes || ''].map(csvEsc).join(','));
  });

  const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `betreuungsplan-${cp.childName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${careUI.year}-${String(careUI.month + 1).padStart(2, '0')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Exported CSV spreadsheet');
}
