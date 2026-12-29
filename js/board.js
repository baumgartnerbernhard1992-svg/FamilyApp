/* =========================================================================
 * FAMILYBOARD (JIRA-LIKE KANBAN BOARD, BACKLOG, TICKET MODAL & PROFILES)
 * ========================================================================= */
function renderBoard() {
  const container = document.getElementById('board-columns');
  if (!container) return;

  const statusAccent = {
    'To Do': 'bg-slate-400',
    'In Progress': 'bg-blue-500',
    'In Review': 'bg-amber-500',
    'Done': 'bg-emerald-500'
  };

  container.innerHTML = STATUSES.map(status => {
    const tickets = state.tickets.filter(t => t.status === status && matchesFilters(t));
    return `
      <div class="bg-slate-100/80 border border-slate-200/80 rounded-2xl p-2.5 flex flex-col min-h-[160px] transition-colors"
           ondragover="onDragOver(event)"
           ondragleave="onDragLeave(event)"
           ondrop="onDrop(event, '${status}')">
        <div class="flex items-center justify-between px-1.5 py-1.5 mb-2">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full ${statusAccent[status]}"></span>
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-700">${status}</h3>
            <span class="px-1.5 py-0.5 rounded-full bg-slate-200/80 text-slate-600 text-[11px] font-bold">${tickets.length}</span>
          </div>
          <button onclick="openTicketModal({ status: '${status}' })" title="Add to ${status}" class="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-white transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        <div class="space-y-2.5 flex-1">
          ${tickets.length ? tickets.map(renderCard).join('') : `
            <div class="border border-dashed border-slate-300 rounded-xl py-6 text-center text-xs text-slate-400 font-medium">
              No tickets
            </div>
          `}
        </div>
      </div>
    `;
  }).join('');
}

function renderCard(t) {
  const user = getUser(t.assigneeId);
  const uColor = getUserColor(user);
  const typeInfo = getTypeBadge(t.type);
  const parent = t.parentId ? getTicket(t.parentId) : null;
  const due = formatDueDate(t.dueDate, t.status);
  const blocked = isTicketBlocked(t);
  const subtasks = t.type === 'Task' ? state.tickets.filter(s => s.parentId === t.id && s.type === 'Subtask') : [];
  const doneSubtasks = subtasks.filter(s => s.status === 'Done').length;

  return `
    <article draggable="true"
             ondragstart="onDragStart(event, '${t.id}')"
             ondragend="onDragEnd(event)"
             onclick="openTicketModal({ id: '${t.id}' })"
             class="group bg-white rounded-xl border border-slate-200 border-l-4 ${uColor.border} p-3 shadow-sm hover:shadow-md transition-all cursor-pointer active:scale-[0.99]">
      <div class="flex items-center justify-between gap-2 mb-1.5">
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="text-[11px] font-bold text-slate-400">${t.id}</span>
          <span class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold ${typeInfo.cls}">
            ${typeInfo.icon} ${typeInfo.label}
          </span>
          ${blocked ? `<span class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-red-100 text-red-700 border border-red-200" title="Blocked by incomplete dependency">⚠ Blocked</span>` : ''}
        </div>
        <span class="w-6 h-6 rounded-full ${uColor.avatar} text-[11px] font-bold flex items-center justify-center shrink-0 shadow-sm" title="Assigned to ${escapeHtml(user.name)}">
          ${escapeHtml(user.name.charAt(0).toUpperCase())}
        </span>
      </div>

      <h4 class="text-sm font-semibold text-slate-800 leading-snug mb-2 group-hover:text-indigo-700 transition-colors">
        ${escapeHtml(t.title)}
      </h4>

      ${parent ? `
        <div class="mb-2">
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ${parent.type === 'Epic' ? 'bg-violet-50 text-violet-700 border border-violet-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}">
            ${parent.type === 'Epic' ? '⚡' : '↑'} ${escapeHtml(parent.title)}
          </span>
        </div>
      ` : ''}

      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${getPriorityStyle(t.priority)}">${t.priority}</span>
          ${due ? `<span class="px-1.5 py-0.5 rounded-md text-[10px] border ${due.cls}">${due.label}</span>` : ''}
          ${subtasks.length ? `<span class="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">${doneSubtasks}/${subtasks.length} sub</span>` : ''}
        </div>

        <select onclick="event.stopPropagation()" onchange="moveTicketStatus('${t.id}', this.value)"
                title="Quick move status"
                class="md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 text-[10px] font-semibold bg-slate-100 border border-slate-200 rounded-lg px-1.5 py-0.5 outline-none transition-opacity">
          ${STATUSES.map(s => `<option value="${s}" ${s === t.status ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>
    </article>
  `;
}

function renderBacklog() {
  const container = document.getElementById('backlog-container');
  if (!container) return;

  const epics = state.tickets.filter(t => t.type === 'Epic');
  const sections = [
    ...epics.map(epic => ({
      key: epic.id,
      epic,
      tasks: state.tickets.filter(t => t.type === 'Task' && t.parentId === epic.id && matchesFilters(t))
    })),
    {
      key: 'NO_EPIC',
      epic: null,
      tasks: state.tickets.filter(t => t.type === 'Task' && !t.parentId && matchesFilters(t))
    }
  ];

  container.innerHTML = sections.map(sec => {
    const isCollapsed = !!state.collapsedEpics[sec.key];
    const title = sec.epic ? sec.epic.title : 'Unassigned / No Epic';
    const epicUser = sec.epic ? getUser(sec.epic.assigneeId) : null;
    const epicColor = epicUser ? getUserColor(epicUser) : null;

    return `
      <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div class="px-4 py-3 bg-slate-50/90 border-b border-slate-100 flex items-center justify-between gap-2">
          <button onclick="toggleEpicCollapse('${sec.key}')" class="flex items-center gap-2.5 text-left min-w-0 flex-1">
            <svg class="w-4 h-4 text-slate-400 shrink-0 transition-transform ${isCollapsed ? '-rotate-90' : ''}" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
            ${sec.epic ? `<span class="px-1.5 py-0.5 rounded-md bg-violet-100 text-violet-700 text-[10px] font-bold shrink-0">⚡ ${sec.epic.id}</span>` : ''}
            <span class="font-bold text-sm text-slate-800 truncate">${escapeHtml(title)}</span>
            <span class="text-xs font-semibold text-slate-400 shrink-0">(${sec.tasks.length})</span>
          </button>
          <div class="flex items-center gap-1.5 shrink-0">
            ${sec.epic ? `
              <button onclick="openTicketModal({ id: '${sec.epic.id}' })" class="hidden sm:inline-flex px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-500 hover:bg-slate-200">Edit</button>
              <span class="w-5 h-5 rounded-full ${epicColor.avatar} text-[10px] font-bold flex items-center justify-center">${escapeHtml(epicUser.name.charAt(0))}</span>
            ` : ''}
            <button onclick="openTicketModal({ type: 'Task', parentId: ${sec.epic ? `'${sec.epic.id}'` : 'null'} })" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">
              + Task
            </button>
          </div>
        </div>

        <div class="${isCollapsed ? 'hidden' : 'divide-y divide-slate-100'}">
          ${sec.tasks.length ? sec.tasks.map(task => {
            const u = getUser(task.assigneeId);
            const uc = getUserColor(u);
            const due = formatDueDate(task.dueDate, task.status);
            const blocked = isTicketBlocked(task);
            const subs = state.tickets.filter(s => s.type === 'Subtask' && s.parentId === task.id);

            return `
              <div class="p-3 sm:px-4 hover:bg-slate-50/70 transition-colors">
                <div class="flex items-center justify-between gap-2 cursor-pointer" onclick="openTicketModal({ id: '${task.id}' })">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-1.5 h-6 rounded-full shrink-0" style="background:${uc.hex}"></span>
                    <span class="text-[11px] font-bold text-slate-400 shrink-0">${task.id}</span>
                    <span class="text-sm font-semibold text-slate-800 truncate">${escapeHtml(task.title)}</span>
                    ${blocked ? `<span class="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-bold shrink-0">⚠ Blocked</span>` : ''}
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    ${due ? `<span class="hidden sm:inline px-1.5 py-0.5 rounded-md text-[10px] border ${due.cls}">${due.label}</span>` : ''}
                    <span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${getPriorityStyle(task.priority)}">${task.priority}</span>
                    <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700">${task.status}</span>
                    <span class="w-5 h-5 rounded-full ${uc.avatar} text-[10px] font-bold flex items-center justify-center">${escapeHtml(u.name.charAt(0))}</span>
                  </div>
                </div>

                ${subs.length ? `
                  <div class="mt-2 ml-5 space-y-1">
                    ${subs.map(s => `
                      <div class="flex items-center gap-2 text-xs text-slate-600">
                        <input type="checkbox" ${s.status === 'Done' ? 'checked' : ''}
                          onchange="toggleSubtaskDone('${s.id}', this.checked)"
                          class="rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer" />
                        <button onclick="openTicketModal({ id: '${s.id}' })" class="hover:text-indigo-700 ${s.status === 'Done' ? 'line-through text-slate-400' : ''}">
                          ${escapeHtml(s.title)}
                        </button>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('') : `
            <div class="px-4 py-5 text-center text-xs text-slate-400">No tasks in this section yet.</div>
          `}
        </div>
      </div>
    `;
  }).join('');
}

/* =========================================================================
 * BOARD INTERACTIONS
 * ========================================================================= */
function setFilter(key, val) {
  filters[key] = val;
  if (state.currentView === 'board') renderBoard();
  else if (state.currentView === 'backlog') renderBacklog();
}

function toggleEpicCollapse(key) {
  state.collapsedEpics[key] = !state.collapsedEpics[key];
  saveState({ collapsedEpics: state.collapsedEpics });
  renderBacklog();
}

function moveTicketStatus(id, newStatus) {
  const t = getTicket(id);
  if (!t || t.status === newStatus) return;
  t.status = newStatus;
  saveState({ tickets: state.tickets });
  renderAll();
  showToast(`${t.id} moved to ${newStatus}`);
}

function toggleSubtaskDone(id, checked) {
  const t = getTicket(id);
  if (!t) return;
  t.status = checked ? 'Done' : 'To Do';
  saveState({ tickets: state.tickets });
  renderAll();
}

function onDragStart(e, id) {
  draggedTicketId = id;
  e.dataTransfer.setData('text/plain', id);
  setTimeout(() => e.target.classList.add('dragging'), 0);
}

function onDragEnd(e) {
  e.target.classList.remove('dragging');
  document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
}

function onDragOver(e) {
  e.preventDefault();
  e.currentTarget.classList.add('drag-over');
}

function onDragLeave(e) {
  e.currentTarget.classList.remove('drag-over');
}

function onDrop(e, newStatus) {
  e.preventDefault();
  e.currentTarget.classList.remove('drag-over');
  const id = e.dataTransfer.getData('text/plain') || draggedTicketId;
  if (id) moveTicketStatus(id, newStatus);
}

/* =========================================================================
 * TICKET MODAL
 * ========================================================================= */
function openTicketModal(opts = {}) {
  const modal = document.getElementById('ticket-modal');
  const isEdit = !!opts.id;
  const ticket = isEdit ? getTicket(opts.id) : null;
  if (isEdit && !ticket) return;

  document.getElementById('modal-title').textContent = isEdit ? 'Edit Ticket' : 'Create Ticket';
  document.getElementById('modal-ticket-id').textContent = isEdit ? ticket.id : `FAM-${state.nextNum}`;
  document.getElementById('field-id').value = isEdit ? ticket.id : '';
  document.getElementById('field-title').value = isEdit ? ticket.title : '';
  document.getElementById('field-type').value = isEdit ? ticket.type : (opts.type || 'Task');
  document.getElementById('field-status').value = isEdit ? ticket.status : (opts.status || 'To Do');
  document.getElementById('field-priority').value = isEdit ? ticket.priority : 'Medium';
  document.getElementById('field-due').value = isEdit ? (ticket.dueDate || '') : '';
  document.getElementById('field-desc').value = isEdit ? (ticket.description || '') : '';

  const assigneeSel = document.getElementById('field-assignee');
  assigneeSel.innerHTML = state.users.map(u => `<option value="${u.id}">${escapeHtml(u.name)}</option>`).join('');
  assigneeSel.value = isEdit ? ticket.assigneeId : state.activeUserId;

  updateParentOptions(isEdit ? ticket.parentId : (opts.parentId || ''));

  document.getElementById('delete-ticket-btn').classList.toggle('hidden', !isEdit);

  const showSubs = isEdit && ticket.type === 'Task';
  document.getElementById('subtasks-section').classList.toggle('hidden', !showSubs);
  if (showSubs) renderModalSubtasks(ticket.id);

  document.getElementById('dependencies-section').classList.toggle('hidden', !isEdit);
  if (isEdit) renderModalDependencies(ticket);

  modal.classList.remove('hidden');
  setTimeout(() => document.getElementById('field-title').focus(), 60);
}

function closeTicketModal() {
  document.getElementById('ticket-modal').classList.add('hidden');
}

function updateParentOptions(selectedVal) {
  const type = document.getElementById('field-type').value;
  const wrapper = document.getElementById('parent-field-wrapper');
  const label = document.getElementById('parent-field-label');
  const sel = document.getElementById('field-parent');

  if (type === 'Epic') {
    wrapper.classList.add('opacity-40', 'pointer-events-none');
    sel.innerHTML = '<option value="">None (Top-level Epic)</option>';
    return;
  }
  wrapper.classList.remove('opacity-40', 'pointer-events-none');
  const parentType = type === 'Task' ? 'Epic' : 'Task';
  label.textContent = type === 'Task' ? 'Parent Epic' : 'Parent Task';
  const candidates = state.tickets.filter(t => t.type === parentType);
  sel.innerHTML = `<option value="">None</option>` + candidates.map(c =>
    `<option value="${c.id}">${c.id} · ${escapeHtml(c.title)}</option>`
  ).join('');
  if (selectedVal) sel.value = selectedVal;
}

function saveTicket(e) {
  e.preventDefault();
  const id = document.getElementById('field-id').value;
  const payload = {
    type: document.getElementById('field-type').value,
    title: document.getElementById('field-title').value.trim(),
    status: document.getElementById('field-status').value,
    assigneeId: document.getElementById('field-assignee').value,
    priority: document.getElementById('field-priority').value,
    dueDate: document.getElementById('field-due').value || null,
    parentId: document.getElementById('field-parent').value || null,
    description: document.getElementById('field-desc').value.trim()
  };
  if (payload.type === 'Epic') payload.parentId = null;

  if (id) {
    const existing = getTicket(id);
    Object.assign(existing, payload);
    showToast(`${id} updated`);
  } else {
    const newId = `FAM-${state.nextNum++}`;
    state.tickets.push({
      id: newId,
      ...payload,
      blockedBy: [],
      blocks: []
    });
    showToast(`${newId} created`);
  }

  saveState({ nextNum: state.nextNum, tickets: state.tickets });
  closeTicketModal();
  renderAll();
}

function deleteCurrentTicket() {
  const id = document.getElementById('field-id').value;
  if (!id) return;
  state.tickets = state.tickets.filter(t => t.id !== id);
  state.tickets.forEach(t => {
    if (t.parentId === id) t.parentId = null;
    t.blockedBy = (t.blockedBy || []).filter(x => x !== id);
    t.blocks = (t.blocks || []).filter(x => x !== id);
  });
  saveState({ tickets: state.tickets });
  closeTicketModal();
  renderAll();
  showToast(`${id} deleted`);
}

function renderModalSubtasks(parentId) {
  const subs = state.tickets.filter(s => s.type === 'Subtask' && s.parentId === parentId);
  const doneCount = subs.filter(s => s.status === 'Done').length;
  document.getElementById('subtask-progress').textContent = `${doneCount}/${subs.length} done`;
  document.getElementById('subtasks-list').innerHTML = subs.length ? subs.map(s => `
    <div class="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5">
      <label class="flex items-center gap-2 text-sm flex-1 cursor-pointer">
        <input type="checkbox" ${s.status === 'Done' ? 'checked' : ''}
          onchange="toggleSubtaskDone('${s.id}', this.checked); renderModalSubtasks('${parentId}');"
          class="rounded text-indigo-600" />
        <span class="${s.status === 'Done' ? 'line-through text-slate-400' : 'text-slate-700'}">${escapeHtml(s.title)}</span>
      </label>
      <button type="button" onclick="openTicketModal({ id: '${s.id}' })" class="text-[11px] font-semibold text-indigo-600 hover:underline">Open</button>
    </div>
  `).join('') : `<p class="text-xs text-slate-400">No subtasks yet.</p>`;
}

function addQuickSubtask() {
  const parentId = document.getElementById('field-id').value;
  const input = document.getElementById('quick-subtask-input');
  const title = input.value.trim();
  if (!parentId || !title) return;
  const parent = getTicket(parentId);
  state.tickets.push({
    id: `FAM-${state.nextNum++}`,
    type: 'Subtask',
    title,
    description: '',
    status: 'To Do',
    assigneeId: parent.assigneeId,
    priority: 'Low',
    dueDate: parent.dueDate || null,
    parentId,
    blockedBy: [],
    blocks: []
  });
  input.value = '';
  saveState({ nextNum: state.nextNum, tickets: state.tickets });
  renderModalSubtasks(parentId);
  renderAll();
}

function renderModalDependencies(ticket) {
  const blockedBy = (ticket.blockedBy || []).map(getTicket).filter(Boolean);
  const blocks = (ticket.blocks || []).map(getTicket).filter(Boolean);

  const items = [
    ...blockedBy.map(t => ({ rel: 'blockedBy', label: 'Is blocked by', target: t })),
    ...blocks.map(t => ({ rel: 'blocks', label: 'Blocks', target: t }))
  ];

  document.getElementById('dependencies-list').innerHTML = items.length ? items.map(({ rel, label, target }) => `
    <div class="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs">
      <div class="flex items-center gap-1.5 min-w-0">
        <span class="font-bold px-1.5 py-0.5 rounded ${rel === 'blockedBy' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'} shrink-0">${label}</span>
        <button type="button" onclick="openTicketModal({ id: '${target.id}' })" class="font-semibold text-indigo-600 hover:underline truncate">
          ${target.id} · ${escapeHtml(target.title)}
        </button>
        <span class="text-[10px] font-bold text-slate-400 shrink-0">(${target.status})</span>
      </div>
      <button type="button" onclick="removeDependencyLink('${ticket.id}', '${rel}', '${target.id}')" class="text-slate-400 hover:text-rose-600 font-bold px-1">✕</button>
    </div>
  `).join('') : `<p class="text-xs text-slate-400">No linked tickets yet.</p>`;

  const sel = document.getElementById('link-target');
  const others = state.tickets.filter(t => t.id !== ticket.id);
  sel.innerHTML = others.map(o => `<option value="${o.id}">${o.id} · ${escapeHtml(o.title)}</option>`).join('');
}

function addDependencyLink() {
  const id = document.getElementById('field-id').value;
  const rel = document.getElementById('link-relation').value;
  const targetId = document.getElementById('link-target').value;
  const t = getTicket(id);
  const target = getTicket(targetId);
  if (!t || !target) return;

  t.blockedBy = t.blockedBy || [];
  t.blocks = t.blocks || [];
  target.blockedBy = target.blockedBy || [];
  target.blocks = target.blocks || [];

  if (rel === 'blockedBy') {
    if (!t.blockedBy.includes(targetId)) t.blockedBy.push(targetId);
    if (!target.blocks.includes(id)) target.blocks.push(id);
  } else {
    if (!t.blocks.includes(targetId)) t.blocks.push(targetId);
    if (!target.blockedBy.includes(id)) target.blockedBy.push(id);
  }
  saveState({ tickets: state.tickets });
  renderModalDependencies(t);
  renderAll();
  showToast('Dependency linked');
}

function removeDependencyLink(id, rel, targetId) {
  const t = getTicket(id);
  const target = getTicket(targetId);
  if (!t || !target) return;
  if (rel === 'blockedBy') {
    t.blockedBy = (t.blockedBy || []).filter(x => x !== targetId);
    target.blocks = (target.blocks || []).filter(x => x !== id);
  } else {
    t.blocks = (t.blocks || []).filter(x => x !== targetId);
    target.blockedBy = (target.blockedBy || []).filter(x => x !== id);
  }
  saveState({ tickets: state.tickets });
  renderModalDependencies(t);
  renderAll();
}

/* =========================================================================
 * FAMILY PROFILES SETTINGS MODAL
 * ========================================================================= */
function openSettingsModal() {
  renderSettingsProfiles();
  document.getElementById('settings-modal').classList.remove('hidden');
}

function closeSettingsModal() {
  document.getElementById('settings-modal').classList.add('hidden');
}

function renderSettingsProfiles() {
  document.getElementById('settings-profiles-list').innerHTML = state.users.map(u => {
    const c = getUserColor(u);
    return `
      <div class="flex items-center gap-2">
        <span class="w-8 h-8 rounded-full ${c.avatar} text-xs font-bold flex items-center justify-center shrink-0">${escapeHtml(u.name.charAt(0).toUpperCase())}</span>
        <input type="text" value="${escapeHtml(u.name)}"
          onchange="renameProfile('${u.id}', this.value)"
          class="flex-1 px-3 py-1.5 text-sm font-medium bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-400" />
      </div>
    `;
  }).join('');
}

function renameProfile(id, newName) {
  const u = getUser(id);
  if (!u || !newName.trim()) return;
  u.name = newName.trim();
  saveState({ users: state.users });
  renderSettingsProfiles();
  renderAll();
}

function addProfile() {
  const input = document.getElementById('new-profile-name');
  const name = input.value.trim();
  if (!name) return;
  const color = COLOR_PALETTE[state.users.length % COLOR_PALETTE.length].key;
  state.users.push({ id: 'u' + Date.now(), name, color });
  input.value = '';
  saveState({ users: state.users });
  renderSettingsProfiles();
  renderAll();
  showToast(`${name} added!`);
}

function resetDemoData() {
  if (!confirm('Reset all FamilyBoard tickets & profiles to sample data? Your Betreuungsplan will be kept.')) return;
  const seed = createSeedData();
  state.nextNum = seed.nextNum;
  state.users = seed.users;
  state.tickets = seed.tickets;
  state.collapsedEpics = {};
  state.activeUserId = seed.activeUserId;
  saveState({
    nextNum: state.nextNum,
    users: state.users,
    tickets: state.tickets,
    collapsedEpics: state.collapsedEpics,
  });
  closeSettingsModal();
  renderAll();
  showToast('Sample board data restored');
}
