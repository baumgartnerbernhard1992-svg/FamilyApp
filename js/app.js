/* =========================================================================
 * APP ROUTER, HEADER, CLOUD SYNC & BOOTSTRAP
 * ========================================================================= */
let _pendingRemoteRender = false;

function renderAll() {
  renderHeader();
  renderViewToggle();

  if (state.currentView === 'home') {
    renderHome();
  } else if (state.currentView === 'board') {
    renderBoard();
  } else if (state.currentView === 'backlog') {
    renderBacklog();
  } else if (state.currentView === 'careplan') {
    renderCarePlan();
  } else if (state.currentView === 'todos') {
    renderTodos();
  }
}

function renderHeader() {
  const switcher = document.getElementById('profile-switcher');
  if (switcher) {
    switcher.innerHTML = state.users.map(u => {
      const c = getUserColor(u);
      const active = u.id === state.activeUserId;
      return `
        <button onclick="setActiveUser('${u.id}')" title="Active profile: ${escapeHtml(u.name)}"
          class="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${active ? `${c.avatar} shadow-sm` : 'text-slate-600 hover:bg-slate-200'}">
          <span class="w-2 h-2 rounded-full shrink-0 ${active ? 'bg-white' : ''}" style="${active ? '' : `background:${c.hex}`}"></span>
          <span class="hidden lg:inline">${escapeHtml(u.name)}</span>
          <span class="lg:hidden">${escapeHtml(u.name.charAt(0).toUpperCase())}</span>
        </button>
      `;
    }).join('');
  }

  const legend = document.getElementById('color-legend');
  if (legend) {
    legend.innerHTML = `<span class="text-slate-400">Colors:</span>` + state.users.map(u => {
      const c = getUserColor(u);
      return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border ${c.soft}">
        <span class="w-2 h-2 rounded-full" style="background:${c.hex}"></span>${escapeHtml(u.name)}
      </span>`;
    }).join('');
  }

  // Context-aware subtitle & desktop primary CTA
  const subtitle = document.getElementById('brand-subtitle');
  if (subtitle) {
    const map = {
      home: 'Family hub, pickup plan & lists',
      board: 'Home tasks, epics & dependencies',
      backlog: 'Epics, tasks & subtasks',
      careplan: `Betreuungsplan ${state.carePlan.childName}`,
      todos: 'Lists & recurring tasks'
    };
    subtitle.textContent = map[state.currentView] || map.home;
  }

  const desktopCta = document.getElementById('header-primary-cta');
  if (desktopCta) {
    if (state.currentView === 'careplan') {
      desktopCta.className = 'hidden md:inline-flex items-center gap-1.5 px-3 lg:px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.98] text-white text-xs lg:text-sm font-semibold shadow-sm transition-all whitespace-nowrap shrink-0';
      desktopCta.innerHTML = `
        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        Plan Day
      `;
    } else if (state.currentView === 'todos') {
      desktopCta.className = 'hidden md:inline-flex items-center gap-1.5 px-3 lg:px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white text-xs lg:text-sm font-semibold shadow-sm transition-all whitespace-nowrap shrink-0';
      desktopCta.innerHTML = `
        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        New Task
      `;
    } else {
      desktopCta.className = 'hidden md:inline-flex items-center gap-1.5 px-3 lg:px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white text-xs lg:text-sm font-semibold shadow-sm transition-all whitespace-nowrap shrink-0';
      desktopCta.innerHTML = `
        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        New Ticket
      `;
    }
  }

  const mobileFab = document.getElementById('mobile-primary-fab');
  if (mobileFab) {
    if (state.currentView === 'careplan') {
      mobileFab.className = 'flex items-center justify-center w-12 h-12 rounded-full bg-teal-600 active:scale-95 text-white shadow-lg shadow-teal-600/30 transition-transform -mt-5 shrink-0';
      mobileFab.title = 'Plan Day';
    } else if (state.currentView === 'todos') {
      mobileFab.className = 'flex items-center justify-center w-12 h-12 rounded-full bg-amber-500 active:scale-95 text-white shadow-lg shadow-amber-500/30 transition-transform -mt-5 shrink-0';
      mobileFab.title = 'New Task';
    } else {
      mobileFab.className = 'flex items-center justify-center w-12 h-12 rounded-full bg-indigo-600 active:scale-95 text-white shadow-lg shadow-indigo-600/30 transition-transform -mt-5 shrink-0';
      mobileFab.title = 'New Ticket';
    }
  }
}

function handlePrimaryCta() {
  if (state.currentView === 'careplan') {
    openCareDayModal(careUI.anchorDate || todayDateStr());
  } else if (state.currentView === 'todos') {
    const listId = (todoUI.activeListId && !todoUI.activeListId.startsWith('__'))
      ? todoUI.activeListId
      : state.todoLists[0]?.id;
    openTodoItemModal({ listId });
  } else {
    openTicketModal();
  }
}

function renderViewToggle() {
  const v = state.currentView;
  const views = ['home', 'board', 'backlog', 'careplan', 'todos'];

  views.forEach(name => {
    const el = document.getElementById(`view-${name}`);
    if (el) el.classList.toggle('hidden', v !== name);
  });

  // Show Jira search/filter bar only on board & backlog views
  const filterBar = document.getElementById('board-filter-bar');
  if (filterBar) filterBar.classList.toggle('hidden', v !== 'board' && v !== 'backlog');

  // Mobile Board/Backlog switch inside board & backlog views
  const mSwitchBoard = document.getElementById('mobile-sub-board');
  const mSwitchBacklog = document.getElementById('mobile-sub-backlog');
  if (mSwitchBoard && mSwitchBacklog) {
    mSwitchBoard.className = `flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${v === 'board' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'}`;
    mSwitchBacklog.className = `flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${v === 'backlog' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'}`;
  }

  // Desktop nav tabs
  views.forEach(name => {
    const btn = document.getElementById(`nav-${name}-desktop`);
    if (!btn) return;
    const isActive = v === name;
    const activeColor = name === 'careplan'
      ? 'text-teal-700'
      : name === 'todos'
        ? 'text-amber-600'
        : 'text-indigo-600';
    btn.className = `px-2.5 lg:px-3.5 py-1.5 rounded-lg text-xs lg:text-sm font-semibold transition-all whitespace-nowrap ${
      isActive ? `bg-white ${activeColor} shadow-sm` : 'text-slate-600 hover:text-slate-900'
    }`;
  });

  // Mobile bottom nav tabs
  ['home', 'board', 'careplan', 'todos'].forEach(name => {
    const btn = document.getElementById(`nav-${name}-mobile`);
    if (!btn) return;
    const isActive = v === name || (name === 'board' && v === 'backlog');
    const activeColor = name === 'careplan'
      ? 'text-teal-600'
      : name === 'todos'
        ? 'text-amber-600'
        : 'text-indigo-600';
    btn.className = `flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-bold transition-colors ${
      isActive ? activeColor : 'text-slate-400'
    }`;
  });
}

function switchView(view) {
  const valid = ['home', 'board', 'backlog', 'careplan', 'todos'];
  if (!valid.includes(view)) return;
  state.currentView = view;
  persistLocal();
  window.scrollTo({ top: 0, behavior: 'instant' });
  renderAll();
}

function setActiveUser(userId) {
  state.activeUserId = userId;
  persistLocal();
  renderAll();
  showToast(`Active profile: ${getUser(userId).name}`);
}

/* =========================================================================
 * MODAL BACKDROP & KEYBOARD SHORTCUTS
 * ========================================================================= */
function setupGlobalListeners() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeTicketModal();
      closeSettingsModal();
      closeCareDayModal();
      closeCareFillModal();
      closeCareSettingsModal();
      closeTodoListModal();
      closeTodoItemModal();
    }
  });

  ['ticket-modal', 'settings-modal', 'care-day-modal', 'care-fill-modal', 'care-settings-modal', 'todo-list-modal', 'todo-item-modal'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', (e) => {
      if (e.target === el) el.classList.add('hidden');
    });
  });

  document.addEventListener('focusout', () => {
    if (_pendingRemoteRender) {
      setTimeout(() => {
        const active = document.activeElement;
        if (!active || (!active.hasAttribute('data-care-note') && !active.hasAttribute('data-todo-input'))) {
          _pendingRemoteRender = false;
          renderAll();
        }
      }, 50);
    }
  });
}

/* =========================================================================
 * CLOUD SYNC SUBSCRIPTION
 * ========================================================================= */
function startCloudSyncWhenReady() {
  if (!window.cloudBoard || typeof window.cloudBoard.subscribe !== 'function') {
    setTimeout(startCloudSyncWhenReady, 150);
    return;
  }

  window.cloudBoard.subscribe((remote) => {
    if (!remote || typeof remote !== 'object') return;
    if (remote.updatedAt && remote.updatedAt <= _lastCloudWrite + 300) return;

    const localActiveUser = state.activeUserId;
    const localView = state.currentView;
    const hadLocalCarePlan = state.carePlan;
    const hadLocalTodos = state.todoLists;

    // Merge remote state safely without losing local view/profile preferences
    const mergedRaw = {
      ...state,
      ...remote,
      users: Array.isArray(remote.users) && remote.users.length ? remote.users : state.users,
      tickets: Array.isArray(remote.tickets) ? remote.tickets : state.tickets,
      todoLists: Array.isArray(remote.todoLists) ? remote.todoLists : hadLocalTodos,
      carePlan: remote.carePlan
        ? {
            childName: remote.carePlan.childName || hadLocalCarePlan.childName,
            columns: Array.isArray(remote.carePlan.columns) && remote.carePlan.columns.length
              ? remote.carePlan.columns
              : hadLocalCarePlan.columns,
            people: Array.isArray(remote.carePlan.people) && remote.carePlan.people.length
              ? remote.carePlan.people
              : hadLocalCarePlan.people,
            days: {
              ...(hadLocalCarePlan.days || {}),
              ...(remote.carePlan.days || {}),
            }
          }
        : hadLocalCarePlan,
    };

    state = normalizeState(mergedRaw);
    state.activeUserId = state.users.some(u => u.id === localActiveUser) ? localActiveUser : state.users[0].id;
    state.currentView = localView;
    persistLocal();

    // Avoid interrupting user while typing inside an inline care plan note or quick todo input
    const activeEl = document.activeElement;
    if (activeEl && (activeEl.hasAttribute('data-care-note') || activeEl.hasAttribute('data-todo-input'))) {
      _pendingRemoteRender = true;
      return;
    }

    renderAll();
  });
}

// Boot
setupGlobalListeners();
renderAll();
startCloudSyncWhenReady();
