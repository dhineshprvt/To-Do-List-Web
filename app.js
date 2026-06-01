/**
 * AeroTask - Premium Productivity Workspace
 * Advanced: Command palette, keyboard shortcuts, drag-and-drop, tags, smart views,
 * bulk actions, undo stack, activity heatmap, toasts, and PWA-ready persistence.
 */

class AeroTaskApp {
  constructor() {
    this.tasks = [];
    this.categories = [];
    this.activityLog = [];
    this.undoStack = [];
    this.selectedTaskIds = new Set();
    this.draggedTaskId = null;
    
    this.defaultCategories = [
      { id: 'work', name: 'Work', color: '#8b5cf6', isDefault: true },
      { id: 'personal', name: 'Personal', color: '#3b82f6', isDefault: true },
      { id: 'shopping', name: 'Shopping', color: '#f59e0b', isDefault: true },
      { id: 'health', name: 'Health', color: '#10b981', isDefault: true }
    ];

    this.activeFilters = {
      search: '',
      status: 'all',
      priority: 'all',
      category: 'all',
      quickView: null
    };
    
    this.currentSort = 'created-desc';
    this.editingTaskId = null;
    this.currentActiveView = 'tasks';
    this.commandPaletteOpen = false;
    this.commandSelectedIndex = 0;
    this.focusMode = false;
    this.calendarMonth = new Date().getMonth();
    this.calendarYear = new Date().getFullYear();

    this.timerTimeLeft = 1500;
    this.timerPresetTime = 1500;
    this.timerInterval = null;
    this.isTimerRunning = false;
    this.timerLinkedTaskId = null;
    this.timeTrackingTaskId = null;
    this.timeTrackingStartedAt = null;
    this.detailTaskId = null;
    this.templates = [];
    this.filterPresets = [];
    this.settings = {
      dailyGoal: 5,
      themeMode: 'dark',
      compactMode: false,
      remindersEnabled: true
    };
    this.reminderCheckInterval = null;
    this.firedReminders = new Set();

    this.initDOMElements();
    this.loadSettings();
    this.loadTheme();
    this.loadData();
    this.initEventListeners();
    this.initTimerUI();
    this.initKeyboardShortcuts();
    this.requestNotificationPermission();
    this.startReminderChecker();
    this.render();
  }

  // --- INITIALIZATION ---
  initDOMElements() {
    this.themeToggle = document.getElementById('theme-toggle');
    
    // Stats elements
    this.statProgressText = document.getElementById('stat-progress-text');
    this.statProgressFill = document.getElementById('stat-progress-fill');
    this.statPendingCount = document.getElementById('stat-pending-count');
    this.statCompletedCount = document.getElementById('stat-completed-count');
    this.statOverdueCount = document.getElementById('stat-overdue-count');
    this.statOverdueBadge = document.getElementById('stat-overdue-badge');

    // Sidebar panels
    this.searchInput = document.getElementById('search-input');
    this.categoriesFilterList = document.getElementById('categories-filter-list');
    
    // Toolbar & Form
    this.sortSelect = document.getElementById('sort-select');
    this.btnShowAddTask = document.getElementById('btn-show-add-task');
    this.taskFormCard = document.getElementById('task-form-card');
    this.taskForm = document.getElementById('task-form');
    this.formTitle = document.getElementById('form-title');
    this.taskEditId = document.getElementById('task-edit-id');
    this.taskTitleInput = document.getElementById('task-title');
    this.taskDescInput = document.getElementById('task-desc');
    this.taskDueInput = document.getElementById('task-due');
    this.taskPriorityInput = document.getElementById('task-priority');
    this.taskCategoryInput = document.getElementById('task-category');
    this.btnCancelTask = document.getElementById('btn-cancel-task');
    this.btnClearForm = document.getElementById('btn-clear-form');
    this.btnSaveTask = document.getElementById('btn-save-task');
    
    // Subtasks form elements
    this.formSubtasksList = document.getElementById('form-subtasks-list');
    this.btnAddSubtaskInput = document.getElementById('btn-add-subtask-input');
    
    // View tab buttons
    this.btnViewTasks = document.getElementById('btn-view-tasks');
    this.btnViewAnalytics = document.getElementById('btn-view-analytics');
    this.analyticsView = document.getElementById('analytics-view');
    
    // Analytics details
    this.analyticsRingFill = document.getElementById('analytics-ring-fill');
    this.analyticsRingText = document.getElementById('analytics-ring-text');
    this.analyticsCategoriesBars = document.getElementById('analytics-categories-bars');
    this.analyticsPrioritiesChart = document.getElementById('analytics-priorities-chart');

    // Focus Timer Elements
    this.timerTime = document.getElementById('timer-time');
    this.presetFocus = document.getElementById('preset-focus');
    this.presetShort = document.getElementById('preset-short');
    this.presetLong = document.getElementById('preset-long');
    this.btnTimerToggle = document.getElementById('btn-timer-toggle');
    this.btnTimerReset = document.getElementById('btn-timer-reset');
    this.timerPlayIcon = document.getElementById('timer-play-icon');
    this.timerPauseIcon = document.getElementById('timer-pause-icon');
    
    // Backup & Restore
    this.btnExport = document.getElementById('btn-export');
    this.btnImportTrigger = document.getElementById('btn-import-trigger');
    this.importFileInput = document.getElementById('import-file-input');

    // Task container
    this.taskList = document.getElementById('task-list');
    this.emptyState = document.getElementById('empty-state');
    
    // Category Modal
    this.btnToggleCategoryManager = document.getElementById('btn-toggle-category-manager');
    this.categoryModal = document.getElementById('category-modal');
    this.btnCloseCatModal = document.getElementById('btn-close-cat-modal');
    this.categoryForm = document.getElementById('category-form');
    this.catNameInput = document.getElementById('cat-name');
    this.colorDots = document.querySelectorAll('.color-dot');
    this.modalCategoriesList = document.getElementById('modal-categories-list');
    
    this.selectedCategoryColor = '#3b82f6';

    this.taskTagsInput = document.getElementById('task-tags');
    this.btnCommandPalette = document.getElementById('btn-command-palette');
    this.btnShortcutsHelp = document.getElementById('btn-shortcuts-help');
    this.commandPalette = document.getElementById('command-palette');
    this.commandInput = document.getElementById('command-input');
    this.commandResults = document.getElementById('command-results');
    this.shortcutsModal = document.getElementById('shortcuts-modal');
    this.btnCloseShortcuts = document.getElementById('btn-close-shortcuts');
    this.toastContainer = document.getElementById('toast-container');
    this.bulkToolbar = document.getElementById('bulk-toolbar');
    this.bulkCount = document.getElementById('bulk-count');
    this.btnBulkComplete = document.getElementById('btn-bulk-complete');
    this.btnBulkDelete = document.getElementById('btn-bulk-delete');
    this.btnBulkClear = document.getElementById('btn-bulk-clear');
    this.analyticsHeatmap = document.getElementById('analytics-heatmap');

    this.statStreakCount = document.getElementById('stat-streak-count');
    this.statStreakBadge = document.getElementById('stat-streak-badge');
    this.quickCaptureForm = document.getElementById('quick-capture-form');
    this.quickCaptureInput = document.getElementById('quick-capture-input');
    this.btnFocusMode = document.getElementById('btn-focus-mode');
    this.btnViewKanban = document.getElementById('btn-view-kanban');
    this.btnViewCalendar = document.getElementById('btn-view-calendar');
    this.kanbanView = document.getElementById('kanban-view');
    this.calendarView = document.getElementById('calendar-view');
    this.calendarGrid = document.getElementById('calendar-grid');
    this.calendarMonthLabel = document.getElementById('calendar-month-label');
    this.btnCalPrev = document.getElementById('btn-cal-prev');
    this.btnCalNext = document.getElementById('btn-cal-next');
    this.btnCalToday = document.getElementById('btn-cal-today');
    this.taskRepeatInput = document.getElementById('task-repeat');
    this.taskEstimateInput = document.getElementById('task-estimate');
    this.taskReminderInput = document.getElementById('task-reminder');
    this.taskBlockedByInput = document.getElementById('task-blocked-by');
    this.btnViewMatrix = document.getElementById('btn-view-matrix');
    this.matrixView = document.getElementById('matrix-view');
    this.btnSettings = document.getElementById('btn-settings');
    this.settingsModal = document.getElementById('settings-modal');
    this.btnCloseSettings = document.getElementById('btn-close-settings');
    this.btnSaveSettings = document.getElementById('btn-save-settings');
    this.settingDailyGoal = document.getElementById('setting-daily-goal');
    this.settingThemeMode = document.getElementById('setting-theme-mode');
    this.settingCompact = document.getElementById('setting-compact');
    this.settingReminders = document.getElementById('setting-reminders');
    this.btnExportCsv = document.getElementById('btn-export-csv');
    this.filterPresetSelect = document.getElementById('filter-preset-select');
    this.btnSavePreset = document.getElementById('btn-save-preset');
    this.templatesList = document.getElementById('templates-list');
    this.btnSaveTemplate = document.getElementById('btn-save-template');
    this.dailyGoalProgress = document.getElementById('daily-goal-progress');
    this.dailyGoalFill = document.getElementById('daily-goal-fill');
    this.timerLinkedTaskSelect = document.getElementById('timer-linked-task');
    this.taskDetailPanel = document.getElementById('task-detail-panel');
    this.taskDetailBackdrop = document.getElementById('task-detail-backdrop');
    this.taskDetailBody = document.getElementById('task-detail-body');
    this.detailTitle = document.getElementById('detail-title');
    this.btnCloseDetail = document.getElementById('btn-close-detail');
    this.btnDetailTrack = document.getElementById('btn-detail-track');
    this.btnDetailPin = document.getElementById('btn-detail-pin');
    this.btnDetailEdit = document.getElementById('btn-detail-edit');
  }

  initEventListeners() {
    // Parallax mousemove interaction
    document.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 30; // Max 30px translation offset
      const y = (e.clientY / window.innerHeight - 0.5) * 30;
      document.documentElement.style.setProperty('--mouse-x', `${x}px`);
      document.documentElement.style.setProperty('--mouse-y', `${y}px`);
    });

    // Theme toggle
    this.themeToggle.addEventListener('click', () => this.toggleTheme());
    
    // Search input
    this.searchInput.addEventListener('input', (e) => {
      this.activeFilters.search = e.target.value.trim().toLowerCase();
      this.render();
    });

    // Filters (Status, Priority)
    document.querySelectorAll('.filter-btn[data-filter-type="status"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn[data-filter-type="status"]').forEach(b => b.classList.remove('active'));
        const target = e.currentTarget;
        target.classList.add('active');
        this.activeFilters.status = target.getAttribute('data-filter-val');
        this.render();
      });
    });

    document.querySelectorAll('.badge-btn[data-filter-type="priority"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.badge-btn[data-filter-type="priority"]').forEach(b => b.classList.remove('active'));
        const target = e.currentTarget;
        target.classList.add('active');
        this.activeFilters.priority = target.getAttribute('data-filter-val');
        this.render();
      });
    });

    // Sort select
    this.sortSelect.addEventListener('change', (e) => {
      this.currentSort = e.target.value;
      this.render();
    });

    // View Swapping Toggle
    this.btnViewTasks.addEventListener('click', () => this.switchView('tasks'));
    this.btnViewKanban.addEventListener('click', () => this.switchView('kanban'));
    this.btnViewCalendar.addEventListener('click', () => this.switchView('calendar'));
    this.btnViewAnalytics.addEventListener('click', () => this.switchView('analytics'));

    this.btnFocusMode.addEventListener('click', () => this.toggleFocusMode());
    this.quickCaptureForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.quickCaptureAdd();
    });
    this.btnCalPrev.addEventListener('click', () => this.shiftCalendarMonth(-1));
    this.btnCalNext.addEventListener('click', () => this.shiftCalendarMonth(1));
    this.btnCalToday.addEventListener('click', () => {
      const now = new Date();
      this.calendarMonth = now.getMonth();
      this.calendarYear = now.getFullYear();
      this.renderCalendar();
    });

    this.btnViewMatrix?.addEventListener('click', () => this.switchView('matrix'));
    this.btnSettings?.addEventListener('click', () => this.openSettingsModal());
    this.btnCloseSettings?.addEventListener('click', () => this.settingsModal.classList.add('hidden'));
    this.settingsModal?.addEventListener('click', (e) => {
      if (e.target === this.settingsModal) this.settingsModal.classList.add('hidden');
    });
    this.btnSaveSettings?.addEventListener('click', () => this.saveSettingsFromModal());
    this.btnExportCsv?.addEventListener('click', () => this.exportCsv());
    this.btnSavePreset?.addEventListener('click', () => this.saveFilterPreset());
    this.filterPresetSelect?.addEventListener('change', (e) => this.applyFilterPreset(e.target.value));
    this.btnSaveTemplate?.addEventListener('click', () => this.saveTaskAsTemplate());
    this.btnCloseDetail?.addEventListener('click', () => this.closeTaskDetail());
    this.taskDetailBackdrop?.addEventListener('click', () => this.closeTaskDetail());
    this.btnDetailEdit?.addEventListener('click', () => {
      if (this.detailTaskId) { this.closeTaskDetail(); this.editTask(this.detailTaskId); }
    });
    this.btnDetailPin?.addEventListener('click', () => {
      if (this.detailTaskId) this.togglePin(this.detailTaskId);
    });
    this.btnDetailTrack?.addEventListener('click', () => {
      if (this.detailTaskId) this.toggleTimeTracking(this.detailTaskId);
    });
    this.timerLinkedTaskSelect?.addEventListener('change', (e) => {
      this.timerLinkedTaskId = e.target.value || null;
    });

    // Toggle forms
    this.btnShowAddTask.addEventListener('click', () => {
      this.resetTaskForm();
      this.formTitle.innerText = "Create New Task";
      this.taskFormCard.classList.remove('collapsed');
      this.taskTitleInput.focus();
    });

    this.btnCancelTask.addEventListener('click', () => {
      this.taskFormCard.classList.add('collapsed');
      this.resetTaskForm();
    });

    this.btnClearForm.addEventListener('click', () => {
      this.resetTaskForm();
    });

    // Save task form
    this.taskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveTask();
    });

    // Subtasks addition button in Form
    this.btnAddSubtaskInput.addEventListener('click', () => {
      this.addSubtaskFormRow();
    });

    // Category modal toggle
    this.btnToggleCategoryManager.addEventListener('click', () => {
      this.openCategoryModal();
    });

    this.btnCloseCatModal.addEventListener('click', () => {
      this.categoryModal.classList.add('hidden');
    });

    this.categoryModal.addEventListener('click', (e) => {
      if (e.target === this.categoryModal) {
        this.categoryModal.classList.add('hidden');
      }
    });

    // Category color selection
    this.colorDots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        this.colorDots.forEach(d => d.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.selectedCategoryColor = e.currentTarget.getAttribute('data-color');
      });
    });

    // Create Category Form
    this.categoryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.createCategory();
    });

    // Focus Timer Controls
    this.btnTimerToggle.addEventListener('click', () => this.toggleTimer());
    this.btnTimerReset.addEventListener('click', () => this.resetTimer());
    
    const selectPreset = (btnEl, seconds) => {
      document.querySelectorAll('.timer-preset-btn').forEach(b => b.classList.remove('active'));
      btnEl.classList.add('active');
      this.timerPresetTime = seconds;
      this.resetTimer();
    };

    this.presetFocus.addEventListener('click', (e) => selectPreset(e.target, 1500));
    this.presetShort.addEventListener('click', (e) => selectPreset(e.target, 300));
    this.presetLong.addEventListener('click', (e) => selectPreset(e.target, 900));

    // Backup controls
    this.btnExport.addEventListener('click', () => this.exportData());
    this.btnImportTrigger.addEventListener('click', () => this.importFileInput.click());
    this.importFileInput.addEventListener('change', (e) => this.importData(e));

    // Command palette
    this.btnCommandPalette.addEventListener('click', () => this.openCommandPalette());
    this.commandPalette.addEventListener('click', (e) => {
      if (e.target === this.commandPalette) this.closeCommandPalette();
    });
    this.commandInput.addEventListener('input', () => this.renderCommandResults());
    this.commandInput.addEventListener('keydown', (e) => this.handleCommandKeydown(e));

    // Shortcuts modal
    this.btnShortcutsHelp.addEventListener('click', () => this.openShortcutsModal());
    this.btnCloseShortcuts.addEventListener('click', () => this.shortcutsModal.classList.add('hidden'));
    this.shortcutsModal.addEventListener('click', (e) => {
      if (e.target === this.shortcutsModal) this.shortcutsModal.classList.add('hidden');
    });

    // Quick views
    document.querySelectorAll('.quick-view-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const view = e.currentTarget.getAttribute('data-quick-view');
        const isActive = e.currentTarget.classList.contains('active');
        document.querySelectorAll('.quick-view-btn').forEach(b => b.classList.remove('active'));
        if (isActive) {
          this.activeFilters.quickView = null;
        } else {
          e.currentTarget.classList.add('active');
          this.activeFilters.quickView = view;
        }
        this.render();
      });
    });

    // Bulk actions
    this.btnBulkComplete.addEventListener('click', () => this.bulkComplete());
    this.btnBulkDelete.addEventListener('click', () => this.bulkDelete());
    this.btnBulkClear.addEventListener('click', () => this.clearSelection());

    // Drag-and-drop on task list
    this.taskList.addEventListener('dragover', (e) => this.handleDragOver(e));
    this.taskList.addEventListener('drop', (e) => this.handleDrop(e));
    this.taskList.addEventListener('dragend', () => {
      this.draggedTaskId = null;
      document.querySelectorAll('.task-card-item.drag-over').forEach(el => el.classList.remove('drag-over'));
    });
  }

  // --- TOAST NOTIFICATIONS ---
  showToast(message, type = 'info', duration = 3500) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-message">${this.escapeHTML(message)}</span>
      <button type="button" class="toast-close" aria-label="Dismiss">&times;</button>
    `;
    this.toastContainer.appendChild(toast);
    const dismiss = () => {
      toast.classList.add('toast-exit');
      setTimeout(() => toast.remove(), 300);
    };
    toast.querySelector('.toast-close').addEventListener('click', dismiss);
    setTimeout(dismiss, duration);
  }

  // --- KEYBOARD SHORTCUTS ---
  initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        this.commandPaletteOpen ? this.closeCommandPalette() : this.openCommandPalette();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !isTyping) {
        e.preventDefault();
        this.undoLastAction();
        return;
      }

      if (this.commandPaletteOpen) return;

      if (e.key === 'Escape') {
        this.closeAllOverlays();
        return;
      }

      if (isTyping) return;

      if (e.key === '?') {
        e.preventDefault();
        this.openShortcutsModal();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        this.btnShowAddTask.click();
      } else if (e.key === '/') {
        e.preventDefault();
        this.searchInput.focus();
      } else if (e.key === 'q' || e.key === 'Q') {
        e.preventDefault();
        this.quickCaptureInput?.focus();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        this.toggleFocusMode();
      } else if (e.key === ',') {
        e.preventDefault();
        this.openSettingsModal();
      }
    });
  }

  // --- SETTINGS ---
  loadSettings() {
    try {
      const raw = localStorage.getItem('aerotask_settings');
      if (raw) this.settings = { ...this.settings, ...JSON.parse(raw) };
    } catch { /* keep defaults */ }
    const presets = localStorage.getItem('aerotask_filter_presets');
    if (presets) try { this.filterPresets = JSON.parse(presets); } catch { this.filterPresets = []; }
    const templates = localStorage.getItem('aerotask_templates');
    if (templates) try { this.templates = JSON.parse(templates); } catch { this.templates = []; }
    document.body.classList.toggle('compact-mode', !!this.settings.compactMode);
    this.applyThemeFromSettings();
  }

  saveSettings() {
    localStorage.setItem('aerotask_settings', JSON.stringify(this.settings));
  }

  applyThemeFromSettings() {
    if (this.settings.themeMode === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
      document.documentElement.setAttribute('data-theme', this.settings.themeMode);
    }
  }

  openSettingsModal() {
    this.settingDailyGoal.value = this.settings.dailyGoal;
    this.settingThemeMode.value = this.settings.themeMode;
    this.settingCompact.checked = this.settings.compactMode;
    this.settingReminders.checked = this.settings.remindersEnabled;
    this.settingsModal.classList.remove('hidden');
  }

  saveSettingsFromModal() {
    this.settings.dailyGoal = Math.max(1, parseInt(this.settingDailyGoal.value, 10) || 5);
    this.settings.themeMode = this.settingThemeMode.value;
    this.settings.compactMode = this.settingCompact.checked;
    this.settings.remindersEnabled = this.settingReminders.checked;
    this.saveSettings();
    document.body.classList.toggle('compact-mode', this.settings.compactMode);
    this.applyThemeFromSettings();
    this.settingsModal.classList.add('hidden');
    this.render();
    this.showToast('Settings saved', 'success');
  }

  // --- FILTER PRESETS ---
  saveFilterPreset() {
    const name = prompt('Name this filter preset:');
    if (!name?.trim()) return;
    const preset = {
      id: 'preset-' + Date.now(),
      name: name.trim(),
      filters: { ...this.activeFilters }
    };
    this.filterPresets.push(preset);
    localStorage.setItem('aerotask_filter_presets', JSON.stringify(this.filterPresets));
    this.renderFilterPresets();
    this.showToast(`Preset "${preset.name}" saved`, 'success');
  }

  applyFilterPreset(presetId) {
    if (!presetId) return;
    const preset = this.filterPresets.find(p => p.id === presetId);
    if (!preset) return;
    this.activeFilters = { ...this.activeFilters, ...preset.filters };
    this.searchInput.value = this.activeFilters.search || '';
    document.querySelectorAll('.quick-view-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-quick-view') === this.activeFilters.quickView);
    });
    this.render();
    this.showToast(`Applied: ${preset.name}`, 'info');
  }

  renderFilterPresets() {
    if (!this.filterPresetSelect) return;
    this.filterPresetSelect.innerHTML = '<option value="">— Select preset —</option>' +
      this.filterPresets.map(p => `<option value="${p.id}">${this.escapeHTML(p.name)}</option>`).join('');
  }

  // --- TASK TEMPLATES ---
  saveTaskAsTemplate() {
    const title = this.taskTitleInput.value.trim() || prompt('Template name:');
    if (!title) return;
    const template = {
      id: 'tpl-' + Date.now(),
      name: title,
      title: this.taskTitleInput.value.trim() || title,
      description: this.taskDescInput.value.trim(),
      priority: this.taskPriorityInput.value,
      category: this.taskCategoryInput.value,
      tags: this.parseTags(this.taskTagsInput?.value || ''),
      repeat: this.taskRepeatInput?.value || 'none',
      estimateMinutes: parseInt(this.taskEstimateInput?.value, 10) || null,
      subtasks: []
    };
    const rows = this.formSubtasksList.querySelectorAll('.subtask-input-field');
    rows.forEach(r => { if (r.value.trim()) template.subtasks.push({ title: r.value.trim() }); });
    this.templates.push(template);
    localStorage.setItem('aerotask_templates', JSON.stringify(this.templates));
    this.renderTemplatesList();
    this.showToast('Template saved', 'success');
  }

  applyTemplate(tplId) {
    const tpl = this.templates.find(t => t.id === tplId);
    if (!tpl) return;
    this.resetTaskForm();
    this.taskTitleInput.value = tpl.title;
    this.taskDescInput.value = tpl.description || '';
    this.taskPriorityInput.value = tpl.priority || 'medium';
    this.taskCategoryInput.value = tpl.category || this.categories[0]?.id;
    if (this.taskTagsInput) this.taskTagsInput.value = (tpl.tags || []).join(', ');
    if (this.taskRepeatInput) this.taskRepeatInput.value = tpl.repeat || 'none';
    if (this.taskEstimateInput) this.taskEstimateInput.value = tpl.estimateMinutes || '';
    this.formSubtasksList.innerHTML = '';
    (tpl.subtasks || []).forEach(s => this.addSubtaskFormRow(s.title, false));
    this.taskFormCard.classList.remove('collapsed');
    this.switchView('tasks');
    this.showToast(`Template "${tpl.name}" loaded`, 'info');
  }

  deleteTemplate(tplId) {
    this.templates = this.templates.filter(t => t.id !== tplId);
    localStorage.setItem('aerotask_templates', JSON.stringify(this.templates));
    this.renderTemplatesList();
  }

  renderTemplatesList() {
    if (!this.templatesList) return;
    if (this.templates.length === 0) {
      this.templatesList.innerHTML = '<p class="field-hint">No templates yet</p>';
      return;
    }
    this.templatesList.innerHTML = this.templates.map(t => `
      <div class="template-item">
        <button type="button" class="template-use-btn" data-tpl-id="${t.id}">${this.escapeHTML(t.name)}</button>
        <button type="button" class="template-del-btn" data-tpl-id="${t.id}" title="Delete">&times;</button>
      </div>
    `).join('');
    this.templatesList.querySelectorAll('.template-use-btn').forEach(btn => {
      btn.addEventListener('click', () => this.applyTemplate(btn.getAttribute('data-tpl-id')));
    });
    this.templatesList.querySelectorAll('.template-del-btn').forEach(btn => {
      btn.addEventListener('click', () => this.deleteTemplate(btn.getAttribute('data-tpl-id')));
    });
  }

  // --- CSV EXPORT ---
  exportCsv() {
    const headers = ['Title', 'Description', 'Due', 'Priority', 'Category', 'Status', 'Tags', 'Estimate', 'Time Spent', 'Created'];
    const rows = this.tasks.map(t => {
      const cat = this.categories.find(c => c.id === t.category);
      return [
        t.title,
        (t.description || '').replace(/"/g, '""'),
        t.due || '',
        t.priority,
        cat?.name || t.category,
        t.completed ? 'Completed' : 'Active',
        (t.tags || []).join('; '),
        t.estimateMinutes || '',
        t.timeSpentMinutes || 0,
        new Date(t.created).toISOString()
      ].map(v => `"${v}"`).join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `aerotask_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    this.showToast('CSV exported', 'success');
  }

  // --- EISENHOWER MATRIX ---
  getMatrixQuadrant(task) {
    if (task.completed || task.archived) return null;
    const urgent = this.isTaskUrgent(task);
    const important = task.starred || task.priority === 'high' || task.pinned;
    if (urgent && important) return 'q1';
    if (!urgent && important) return 'q2';
    if (urgent && !important) return 'q3';
    return 'q4';
  }

  isTaskUrgent(task) {
    if (!task.due) return task.priority === 'high';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(task.due + 'T00:00:00');
    const diff = Math.ceil((due - today) / 86400000);
    return diff <= 1;
  }

  isTaskBlocked(task) {
    if (!task.blockedBy) return false;
    const blocker = this.tasks.find(t => t.id === task.blockedBy);
    return blocker && !blocker.completed;
  }

  renderMatrixCard(task) {
    const blocked = this.isTaskBlocked(task);
    return `
      <div class="matrix-card ${blocked ? 'blocked' : ''}" onclick="app.openTaskDetail('${task.id}')">
        <span class="matrix-card-title">${this.escapeHTML(task.title)}</span>
        ${blocked ? '<span class="matrix-blocked-badge">Blocked</span>' : ''}
      </div>
    `;
  }

  renderMatrix() {
    const tasks = this.getFilteredTasks().filter(t => !t.completed && !t.archived);
    const cols = { q1: [], q2: [], q3: [], q4: [] };
    tasks.forEach(t => {
      const q = this.getMatrixQuadrant(t);
      if (q) cols[q].push(t);
    });
    ['q1', 'q2', 'q3', 'q4'].forEach(key => {
      const el = document.getElementById(`matrix-col-${key}`);
      const countEl = document.getElementById(`matrix-count-${key}`);
      if (el) {
        el.innerHTML = cols[key].length
          ? cols[key].map(t => this.renderMatrixCard(t)).join('')
          : '<p class="matrix-empty">Empty</p>';
      }
      if (countEl) countEl.textContent = cols[key].length;
    });
  }

  // --- TASK DETAIL PANEL ---
  openTaskDetail(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;
    this.detailTaskId = id;
    const category = this.categories.find(c => c.id === task.category);
    const blocker = task.blockedBy ? this.tasks.find(t => t.id === task.blockedBy) : null;
    this.detailTitle.textContent = task.title;
    this.btnDetailPin.textContent = task.pinned ? 'Unpin' : 'Pin';
    this.btnDetailTrack.textContent = this.timeTrackingTaskId === id ? 'Stop Timer' : 'Track Time';

    let html = `
      <p class="detail-meta">${category?.name || '—'} · ${task.priority} priority</p>
      ${task.description ? `<p class="detail-desc">${this.escapeHTML(task.description)}</p>` : ''}
      <div class="detail-stats">
        ${task.due ? `<div><strong>Due</strong> ${task.due}</div>` : ''}
        ${task.estimateMinutes ? `<div><strong>Estimate</strong> ${task.estimateMinutes}m</div>` : ''}
        <div><strong>Time spent</strong> ${task.timeSpentMinutes || 0}m</div>
        ${task.repeat !== 'none' ? `<div><strong>Repeats</strong> ${task.repeat}</div>` : ''}
      </div>
      ${blocker ? `<p class="detail-blocked">Blocked by: ${this.escapeHTML(blocker.title)} ${blocker.completed ? '(done)' : '(pending)'}</p>` : ''}
      ${(task.tags || []).length ? `<div class="detail-tags">${task.tags.map(t => `<span>#${t}</span>`).join('')}</div>` : ''}
    `;
    if (task.subtasks?.length) {
      html += '<ul class="detail-subtasks">' + task.subtasks.map(s =>
        `<li class="${s.completed ? 'done' : ''}">${this.escapeHTML(s.title)}</li>`
      ).join('') + '</ul>';
    }
    this.taskDetailBody.innerHTML = html;
    this.taskDetailPanel.classList.remove('hidden');
  }

  closeTaskDetail() {
    this.taskDetailPanel.classList.add('hidden');
    this.detailTaskId = null;
  }

  togglePin(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;
    task.pinned = !task.pinned;
    this.saveTasksToStorage();
    if (this.detailTaskId === id) this.btnDetailPin.textContent = task.pinned ? 'Unpin' : 'Pin';
    this.render();
    this.showToast(task.pinned ? 'Task pinned to top' : 'Unpinned', 'info');
  }

  // --- TIME TRACKING ---
  toggleTimeTracking(id) {
    if (this.timeTrackingTaskId === id) {
      this.stopTimeTracking();
    } else {
      if (this.timeTrackingTaskId) this.stopTimeTracking();
      this.startTimeTracking(id);
    }
  }

  startTimeTracking(id) {
    this.timeTrackingTaskId = id;
    this.timeTrackingStartedAt = Date.now();
    this.timerLinkedTaskId = id;
    if (this.timerLinkedTaskSelect) this.timerLinkedTaskSelect.value = id;
    if (this.detailTaskId === id) this.btnDetailTrack.textContent = 'Stop Timer';
    this.showToast('Time tracking started', 'info');
  }

  stopTimeTracking() {
    if (!this.timeTrackingTaskId || !this.timeTrackingStartedAt) return;
    const task = this.tasks.find(t => t.id === this.timeTrackingTaskId);
    if (task) {
      const mins = Math.round((Date.now() - this.timeTrackingStartedAt) / 60000);
      task.timeSpentMinutes = (task.timeSpentMinutes || 0) + Math.max(1, mins);
      this.saveTasksToStorage();
      this.showToast(`Logged ${Math.max(1, mins)} min on "${task.title}"`, 'success');
    }
    this.timeTrackingTaskId = null;
    this.timeTrackingStartedAt = null;
    if (this.detailTaskId && this.btnDetailTrack) this.btnDetailTrack.textContent = 'Track Time';
  }

  renderTimerTaskOptions() {
    if (!this.timerLinkedTaskSelect) return;
    const active = this.tasks.filter(t => !t.completed && !t.archived);
    this.timerLinkedTaskSelect.innerHTML = '<option value="">— Link to task —</option>' +
      active.map(t => `<option value="${t.id}" ${this.timerLinkedTaskId === t.id ? 'selected' : ''}>${this.escapeHTML(t.title)}</option>`).join('');
  }

  // --- REMINDERS ---
  startReminderChecker() {
    if (this.reminderCheckInterval) clearInterval(this.reminderCheckInterval);
    this.reminderCheckInterval = setInterval(() => this.checkTaskReminders(), 30000);
    this.checkTaskReminders();
  }

  checkTaskReminders() {
    if (!this.settings.remindersEnabled) return;
    const now = Date.now();
    this.tasks.forEach(task => {
      if (!task.reminder || task.completed || task.archived) return;
      const reminderMs = new Date(task.reminder).getTime();
      if (reminderMs <= now && reminderMs > now - 60000 && !this.firedReminders.has(task.id)) {
        this.firedReminders.add(task.id);
        this.showToast(`Reminder: ${task.title}`, 'info', 6000);
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('AeroTask Reminder', { body: task.title });
        }
      }
    });
  }

  // --- DAILY GOAL ---
  renderDailyGoal() {
    const todayStr = new Date().toISOString().split('T')[0];
    const doneToday = new Set();
    this.activityLog.filter(a => a.type === 'complete').forEach(a => {
      const d = new Date(a.timestamp).toISOString().split('T')[0];
      if (d === todayStr) doneToday.add(a.taskId || a.timestamp);
    });
    this.tasks.filter(t => t.completedAt).forEach(t => {
      const d = new Date(t.completedAt).toISOString().split('T')[0];
      if (d === todayStr) doneToday.add(t.id);
    });
    const todayCount = doneToday.size;
    const goal = this.settings.dailyGoal || 5;
    const pct = Math.min(100, Math.round((todayCount / goal) * 100));
    if (this.dailyGoalProgress) this.dailyGoalProgress.textContent = `${Math.min(todayCount, goal)}/${goal}`;
    if (this.dailyGoalFill) this.dailyGoalFill.style.width = `${pct}%`;
  }

  renderBlockedByOptions(excludeId = null) {
    if (!this.taskBlockedByInput) return;
    const current = this.taskBlockedByInput.value;
    const options = this.tasks
      .filter(t => t.id !== excludeId && !t.completed && !t.archived)
      .map(t => `<option value="${t.id}">${this.escapeHTML(t.title)}</option>`)
      .join('');
    this.taskBlockedByInput.innerHTML = '<option value="">None</option>' + options;
    if (current) this.taskBlockedByInput.value = current;
  }

  toggleFocusMode() {
    this.focusMode = !this.focusMode;
    document.body.classList.toggle('focus-mode', this.focusMode);
    this.btnFocusMode.classList.toggle('active', this.focusMode);
    this.showToast(this.focusMode ? 'Focus mode on' : 'Focus mode off', 'info', 2000);
  }

  openShortcutsModal() {
    this.shortcutsModal.classList.remove('hidden');
  }

  closeAllOverlays() {
    this.categoryModal.classList.add('hidden');
    this.shortcutsModal.classList.add('hidden');
    this.settingsModal?.classList.add('hidden');
    this.closeTaskDetail();
    this.closeCommandPalette();
    this.taskFormCard.classList.add('collapsed');
  }

  // --- COMMAND PALETTE ---
  openCommandPalette() {
    this.commandPaletteOpen = true;
    this.commandPalette.classList.remove('hidden');
    this.commandInput.value = '';
    this.commandSelectedIndex = 0;
    this.renderCommandResults();
    setTimeout(() => this.commandInput.focus(), 50);
  }

  closeCommandPalette() {
    this.commandPaletteOpen = false;
    this.commandPalette.classList.add('hidden');
  }

  getCommandItems() {
    const items = [
      { type: 'action', id: 'new-task', label: 'Create new task', icon: '➕', run: () => this.btnShowAddTask.click() },
      { type: 'action', id: 'toggle-theme', label: 'Toggle theme', icon: '🌓', run: () => this.toggleTheme() },
      { type: 'action', id: 'view-analytics', label: 'Open analytics', icon: '📊', run: () => this.switchView('analytics') },
      { type: 'action', id: 'view-kanban', label: 'Open kanban board', icon: '📌', run: () => this.switchView('kanban') },
      { type: 'action', id: 'view-calendar', label: 'Open calendar', icon: '📅', run: () => this.switchView('calendar') },
      { type: 'action', id: 'view-tasks', label: 'Open task list', icon: '📋', run: () => this.switchView('tasks') },
      { type: 'action', id: 'focus-mode', label: 'Toggle focus mode', icon: '👁', run: () => this.toggleFocusMode() },
      { type: 'action', id: 'view-matrix', label: 'Eisenhower matrix', icon: '⊞', run: () => this.switchView('matrix') },
      { type: 'action', id: 'settings', label: 'Workspace settings', icon: '⚙', run: () => this.openSettingsModal() },
      { type: 'action', id: 'export-csv', label: 'Export CSV', icon: '📄', run: () => this.exportCsv() },
      { type: 'action', id: 'export', label: 'Export workspace', icon: '💾', run: () => this.exportData() },
      { type: 'action', id: 'clear-completed', label: 'Clear completed tasks', icon: '🧹', run: () => this.clearCompletedTasks() },
      { type: 'action', id: 'filter-today', label: 'Filter: Due today', icon: '📅', run: () => this.applyQuickView('today') },
      { type: 'action', id: 'filter-overdue', label: 'Filter: Overdue', icon: '⚠️', run: () => this.applyQuickView('overdue') },
    ];
    this.tasks.forEach(task => {
      items.push({
        type: 'task',
        id: task.id,
        label: task.title,
        icon: task.completed ? '✓' : '○',
        run: () => { this.switchView('tasks'); this.editTask(task.id); }
      });
    });
    return items;
  }

  applyQuickView(view) {
    document.querySelectorAll('.quick-view-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-quick-view') === view);
    });
    this.activeFilters.quickView = view;
    this.closeCommandPalette();
    this.render();
  }

  renderCommandResults() {
    const query = this.commandInput.value.trim().toLowerCase();
    const items = this.getCommandItems().filter(item =>
      !query || item.label.toLowerCase().includes(query)
    ).slice(0, 12);

    if (items.length === 0) {
      this.commandResults.innerHTML = '<p class="command-empty">No matching commands</p>';
      return;
    }

    this.commandSelectedIndex = Math.min(this.commandSelectedIndex, items.length - 1);

    this.commandResults.innerHTML = items.map((item, i) => `
      <button type="button" class="command-item ${i === this.commandSelectedIndex ? 'selected' : ''}" data-index="${i}">
        <span class="command-icon">${item.icon}</span>
        <span class="command-label">${this.escapeHTML(item.label)}</span>
        <span class="command-type">${item.type}</span>
      </button>
    `).join('');

    this._commandItems = items;
    this.commandResults.querySelectorAll('.command-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index'), 10);
        this.executeCommand(this._commandItems[idx]);
      });
    });
  }

  handleCommandKeydown(e) {
    const items = this._commandItems || [];
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.commandSelectedIndex = Math.min(this.commandSelectedIndex + 1, items.length - 1);
      this.renderCommandResults();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.commandSelectedIndex = Math.max(this.commandSelectedIndex - 1, 0);
      this.renderCommandResults();
    } else if (e.key === 'Enter' && items[this.commandSelectedIndex]) {
      e.preventDefault();
      this.executeCommand(items[this.commandSelectedIndex]);
    } else if (e.key === 'Escape') {
      this.closeCommandPalette();
    }
  }

  executeCommand(item) {
    if (item?.run) item.run();
    this.closeCommandPalette();
  }

  clearCompletedTasks() {
    const count = this.tasks.filter(t => t.completed).length;
    if (count === 0) {
      this.showToast('No completed tasks to clear', 'info');
      return;
    }
    this.tasks = this.tasks.filter(t => !t.completed);
    this.saveTasksToStorage();
    this.render();
    this.showToast(`Cleared ${count} completed task(s)`, 'success');
  }

  // --- ACTIVITY LOG ---
  logActivity(type, taskId) {
    this.activityLog.push({ type, taskId, timestamp: Date.now() });
    if (this.activityLog.length > 500) this.activityLog = this.activityLog.slice(-500);
    localStorage.setItem('aerotask_activity', JSON.stringify(this.activityLog));
  }

  // --- NOTIFICATIONS ---
  requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }

  checkDueNotifications() {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const today = new Date().toISOString().split('T')[0];
    const overdue = this.tasks.filter(t => t.due && t.due < today && !t.completed);
    const dueToday = this.tasks.filter(t => t.due === today && !t.completed);
    if (overdue.length > 0) {
      new Notification('AeroTask', { body: `${overdue.length} overdue task(s) need attention` });
    } else if (dueToday.length > 0) {
      new Notification('AeroTask', { body: `${dueToday.length} task(s) due today` });
    }
  }

  // --- UNDO ---
  pushUndo(action) {
    this.undoStack.push(action);
    if (this.undoStack.length > 10) this.undoStack.shift();
  }

  undoLastAction() {
    const action = this.undoStack.pop();
    if (!action) {
      this.showToast('Nothing to undo', 'info');
      return;
    }
    if (action.type === 'delete') {
      this.tasks.splice(action.index, 0, action.task);
      this.saveTasksToStorage();
      this.render();
      this.showToast('Task restored', 'success');
    } else if (action.type === 'bulk-delete') {
      const items = action.tasks.map((t, i) => ({ task: t, index: action.indices[i] }));
      items.sort((a, b) => a.index - b.index);
      items.forEach(({ task, index }) => this.tasks.splice(index, 0, task));
      this.saveTasksToStorage();
      this.render();
      this.showToast('Tasks restored', 'success');
    }
  }

  // --- BULK SELECTION ---
  toggleTaskSelection(id) {
    if (this.selectedTaskIds.has(id)) {
      this.selectedTaskIds.delete(id);
    } else {
      this.selectedTaskIds.add(id);
    }
    this.updateBulkToolbar();
    this.renderTaskList();
  }

  clearSelection() {
    this.selectedTaskIds.clear();
    this.updateBulkToolbar();
    this.renderTaskList();
  }

  updateBulkToolbar() {
    const n = this.selectedTaskIds.size;
    if (n > 0) {
      this.bulkToolbar.classList.remove('hidden');
      this.bulkCount.textContent = `${n} selected`;
    } else {
      this.bulkToolbar.classList.add('hidden');
    }
  }

  bulkComplete() {
    this.tasks.forEach(t => {
      if (this.selectedTaskIds.has(t.id)) t.completed = true;
    });
    this.saveTasksToStorage();
    this.clearSelection();
    this.render();
    this.showToast('Selected tasks completed', 'success');
  }

  bulkDelete() {
    const toDelete = this.tasks.filter(t => this.selectedTaskIds.has(t.id));
    if (toDelete.length === 0) return;
    const indices = toDelete.map(t => this.tasks.indexOf(t));
    this.pushUndo({ type: 'bulk-delete', tasks: [...toDelete], indices });
    this.tasks = this.tasks.filter(t => !this.selectedTaskIds.has(t.id));
    this.saveTasksToStorage();
    this.clearSelection();
    this.render();
    this.showToast(`Deleted ${toDelete.length} task(s) — Ctrl+Z to undo`, 'info', 5000);
  }

  // --- DRAG AND DROP ---
  handleDragStart(e, taskId) {
    if (this.currentSort !== 'manual') {
      this.currentSort = 'manual';
      this.sortSelect.value = 'manual';
    }
    this.draggedTaskId = taskId;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', taskId);
    e.currentTarget.classList.add('dragging');
  }

  handleDragOver(e) {
    e.preventDefault();
    const card = e.target.closest('.task-card-item');
    if (card && card.dataset.taskId !== this.draggedTaskId) {
      document.querySelectorAll('.task-card-item.drag-over').forEach(el => el.classList.remove('drag-over'));
      card.classList.add('drag-over');
    }
  }

  handleDrop(e) {
    e.preventDefault();
    const targetCard = e.target.closest('.task-card-item');
    if (!targetCard || !this.draggedTaskId) return;
    const targetId = targetCard.dataset.taskId;
    if (targetId === this.draggedTaskId) return;

    const draggedIdx = this.tasks.findIndex(t => t.id === this.draggedTaskId);
    const targetIdx = this.tasks.findIndex(t => t.id === targetId);
    if (draggedIdx === -1 || targetIdx === -1) return;

    const [moved] = this.tasks.splice(draggedIdx, 1);
    this.tasks.splice(targetIdx, 0, moved);
    this.normalizeTaskOrder();
    this.saveTasksToStorage();
    this.renderTaskList();
  }

  normalizeTaskOrder() {
    this.tasks.forEach((t, i) => { t.order = i; });
  }

  // --- QUICK VIEW FILTER ---
  matchesQuickView(task) {
    if (!this.activeFilters.quickView) return true;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString().split('T')[0];

    switch (this.activeFilters.quickView) {
      case 'today':
        return task.due === todayStr;
      case 'overdue':
        return task.due && task.due < todayStr && !task.completed;
      case 'week': {
        const weekEnd = new Date(today);
        weekEnd.setDate(weekEnd.getDate() + 7);
        if (!task.due) return false;
        const due = new Date(task.due + 'T00:00:00');
        return due >= today && due <= weekEnd;
      }
      case 'starred':
        return !!task.starred;
      case 'archived':
        return !!task.archived;
      default:
        return true;
    }
  }

  getFilteredTasks() {
    return this.tasks.filter(task => {
      if (this.activeFilters.quickView !== 'archived' && task.archived) return false;
      if (this.activeFilters.quickView === 'archived' && !task.archived) return false;

      const search = this.activeFilters.search;
      const matchesSearch = !search ||
        task.title.toLowerCase().includes(search) ||
        (task.description && task.description.toLowerCase().includes(search)) ||
        (task.tags && task.tags.some(t => t.includes(search)));

      const matchesStatus = this.activeFilters.status === 'all' ||
        (this.activeFilters.status === 'completed' && task.completed) ||
        (this.activeFilters.status === 'active' && !task.completed);

      const matchesPriority = this.activeFilters.priority === 'all' ||
        task.priority === this.activeFilters.priority;

      const matchesCategory = this.activeFilters.category === 'all' ||
        task.category === this.activeFilters.category;

      return matchesSearch && matchesStatus && matchesPriority && matchesCategory && this.matchesQuickView(task);
    });
  }

  sortTasks(tasks) {
    return [...tasks].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      switch (this.currentSort) {
        case 'manual': return (a.order ?? 0) - (b.order ?? 0);
        case 'created-desc': return b.created - a.created;
        case 'created-asc': return a.created - b.created;
        case 'due-asc':
          if (!a.due) return 1;
          if (!b.due) return -1;
          return new Date(a.due) - new Date(b.due);
        case 'due-desc':
          if (!a.due) return 1;
          if (!b.due) return -1;
          return new Date(b.due) - new Date(a.due);
        case 'priority-desc': {
          const w = { high: 3, medium: 2, low: 1 };
          return w[b.priority] - w[a.priority];
        }
        default: return 0;
      }
    });
  }

  // --- QUICK CAPTURE (NLP) ---
  parseQuickCapture(input) {
    let text = input.trim();
    const result = {
      title: '',
      due: '',
      priority: 'medium',
      tags: [],
      category: this.categories[0]?.id || 'personal'
    };

    const tagMatches = text.match(/#([\w-]+)/g);
    if (tagMatches) {
      result.tags = tagMatches.map(t => t.slice(1).toLowerCase());
      text = text.replace(/#[\w-]+/g, '').trim();
    }

    const catMatch = text.match(/@([\w-]+)/i);
    if (catMatch) {
      const catName = catMatch[1].toLowerCase();
      const cat = this.categories.find(c => c.name.toLowerCase() === catName || c.id.toLowerCase() === catName);
      if (cat) result.category = cat.id;
      text = text.replace(/@[\w-]+/gi, '').trim();
    }

    const priMatch = text.match(/!(high|medium|low|urgent)/i);
    if (priMatch) {
      result.priority = priMatch[1].toLowerCase() === 'urgent' ? 'high' : priMatch[1].toLowerCase();
      text = text.replace(/!(high|medium|low|urgent)/gi, '').trim();
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const fmt = (d) => d.toISOString().split('T')[0];

    if (/\btomorrow\b/i.test(text)) {
      const d = new Date(today);
      d.setDate(d.getDate() + 1);
      result.due = fmt(d);
      text = text.replace(/\btomorrow\b/gi, '').trim();
    } else if (/\btoday\b/i.test(text)) {
      result.due = fmt(today);
      text = text.replace(/\btoday\b/gi, '').trim();
    } else if (/\bnext week\b/i.test(text)) {
      const d = new Date(today);
      d.setDate(d.getDate() + 7);
      result.due = fmt(d);
      text = text.replace(/\bnext week\b/gi, '').trim();
    } else if (/\bnext month\b/i.test(text)) {
      const d = new Date(today);
      d.setMonth(d.getMonth() + 1);
      result.due = fmt(d);
      text = text.replace(/\bnext month\b/gi, '').trim();
    }

    result.title = text.replace(/\s+/g, ' ').trim();
    return result;
  }

  quickCaptureAdd() {
    const raw = this.quickCaptureInput.value.trim();
    if (!raw) return;

    const parsed = this.parseQuickCapture(raw);
    if (!parsed.title) {
      this.showToast('Could not parse task title', 'error');
      return;
    }

    const newTask = {
      id: 'task-' + Date.now(),
      title: parsed.title,
      description: '',
      due: parsed.due,
      priority: parsed.priority,
      category: parsed.category,
      tags: parsed.tags,
      starred: false,
      archived: false,
      boardColumn: 'todo',
      repeat: 'none',
      estimateMinutes: null,
      order: this.tasks.length,
      completed: false,
      completedAt: null,
      created: Date.now(),
      subtasks: []
    };

    this.tasks.push(newTask);
    this.saveTasksToStorage();
    this.quickCaptureInput.value = '';
    this.switchView('tasks');
    this.render();
    this.showToast(`Added: ${parsed.title}`, 'success');
  }

  getNextDueDate(dueStr, repeat) {
    const base = dueStr ? new Date(dueStr + 'T00:00:00') : new Date();
    base.setHours(0, 0, 0, 0);
    if (repeat === 'daily') base.setDate(base.getDate() + 1);
    else if (repeat === 'weekly') base.setDate(base.getDate() + 7);
    else if (repeat === 'monthly') base.setMonth(base.getMonth() + 1);
    return base.toISOString().split('T')[0];
  }

  spawnRecurringTask(task) {
    if (!task.repeat || task.repeat === 'none') return;
    const nextDue = this.getNextDueDate(task.due, task.repeat);
    this.tasks.push({
      ...task,
      id: 'task-' + Date.now(),
      due: nextDue,
      completed: false,
      completedAt: null,
      boardColumn: 'todo',
      archived: false,
      created: Date.now(),
      subtasks: (task.subtasks || []).map(s => ({ ...s, id: 'sub-' + Date.now() + Math.random(), completed: false }))
    });
    this.showToast(`Next ${task.repeat} task scheduled`, 'info', 3000);
  }

  duplicateTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;
    const copy = {
      ...task,
      id: 'task-' + Date.now(),
      title: task.title + ' (copy)',
      completed: false,
      completedAt: null,
      boardColumn: 'todo',
      archived: false,
      created: Date.now(),
      order: this.tasks.length,
      subtasks: (task.subtasks || []).map((s, i) => ({
        ...s,
        id: 'sub-' + Date.now() + '-' + i,
        completed: false
      }))
    };
    this.tasks.push(copy);
    this.saveTasksToStorage();
    this.render();
    this.showToast('Task duplicated', 'success');
  }

  archiveTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;
    task.archived = true;
    task.completed = true;
    task.boardColumn = 'done';
    this.saveTasksToStorage();
    this.render();
    this.showToast('Task archived', 'info');
  }

  unarchiveTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;
    task.archived = false;
    task.completed = false;
    task.boardColumn = 'todo';
    this.saveTasksToStorage();
    this.render();
    this.showToast('Task restored from archive', 'success');
  }

  calculateStreak() {
    const days = new Set();
    this.activityLog.filter(a => a.type === 'complete').forEach(a => {
      const d = new Date(a.timestamp);
      days.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    });
    this.tasks.filter(t => t.completedAt).forEach(t => {
      const d = new Date(t.completedAt);
      days.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    });

    let streak = 0;
    const check = new Date();
    check.setHours(0, 0, 0, 0);
    while (true) {
      const key = `${check.getFullYear()}-${check.getMonth()}-${check.getDate()}`;
      if (days.has(key)) {
        streak++;
        check.setDate(check.getDate() - 1);
      } else break;
    }
    return streak;
  }

  getBoardColumn(task) {
    if (task.completed || task.boardColumn === 'done') return 'done';
    if (task.boardColumn === 'progress') return 'progress';
    return 'todo';
  }

  setBoardColumn(taskId, column) {
    const task = this.tasks.find(t => t.id === taskId);
    if (!task) return;
    task.boardColumn = column;
    if (column === 'done') {
      task.completed = true;
      task.completedAt = task.completedAt || Date.now();
      this.logActivity('complete', taskId);
    } else {
      task.completed = false;
      task.completedAt = null;
    }
    this.saveTasksToStorage();
    this.render();
  }

  renderKanbanCard(task) {
    const category = this.categories.find(c => c.id === task.category) || { name: '—', color: '#64748b' };
    return `
      <div class="kanban-card glass-card ${task.priority}" draggable="true" data-task-id="${task.id}"
           ondragstart="app.handleKanbanDragStart(event, '${task.id}')">
        <div class="kanban-card-title">${this.escapeHTML(task.title)}</div>
        <div class="kanban-card-meta">
          <span class="kanban-cat-dot" style="background:${category.color}"></span>
          <span class="kanban-priority ${task.priority}">${task.priority}</span>
          ${task.estimateMinutes ? `<span>${task.estimateMinutes}m</span>` : ''}
        </div>
      </div>
    `;
  }

  initKanbanDropZones() {
    document.querySelectorAll('.kanban-column-body').forEach(col => {
      col.addEventListener('dragover', (e) => {
        e.preventDefault();
        col.classList.add('drag-over');
      });
      col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
      col.addEventListener('drop', (e) => {
        e.preventDefault();
        col.classList.remove('drag-over');
        const column = col.getAttribute('data-drop-column');
        if (this.draggedTaskId && column) {
          this.setBoardColumn(this.draggedTaskId, column);
        }
      });
    });
  }

  handleKanbanDragStart(e, taskId) {
    this.draggedTaskId = taskId;
    e.dataTransfer.effectAllowed = 'move';
  }

  renderKanban() {
    const tasks = this.sortTasks(this.getFilteredTasks());
    const cols = { todo: [], progress: [], done: [] };
    tasks.forEach(t => cols[this.getBoardColumn(t)].push(t));

    ['todo', 'progress', 'done'].forEach(key => {
      const el = document.getElementById(`kanban-col-${key}`);
      const countEl = document.getElementById(`kanban-count-${key}`);
      if (el) el.innerHTML = cols[key].map(t => this.renderKanbanCard(t)).join('') || '<p class="kanban-empty">No tasks</p>';
      if (countEl) countEl.textContent = cols[key].length;
    });
    this.initKanbanDropZones();
  }

  shiftCalendarMonth(delta) {
    this.calendarMonth += delta;
    if (this.calendarMonth > 11) { this.calendarMonth = 0; this.calendarYear++; }
    if (this.calendarMonth < 0) { this.calendarMonth = 11; this.calendarYear--; }
    this.renderCalendar();
  }

  renderCalendar() {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    this.calendarMonthLabel.textContent = `${monthNames[this.calendarMonth]} ${this.calendarYear}`;

    const firstDay = new Date(this.calendarYear, this.calendarMonth, 1);
    const lastDay = new Date(this.calendarYear, this.calendarMonth + 1, 0);
    const startPad = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    const todayStr = new Date().toISOString().split('T')[0];

    const tasksByDate = {};
    this.getFilteredTasks().forEach(t => {
      if (t.due) {
        if (!tasksByDate[t.due]) tasksByDate[t.due] = [];
        tasksByDate[t.due].push(t);
      }
    });

    let html = '';
    for (let i = 0; i < startPad; i++) {
      html += '<div class="calendar-day empty"></div>';
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${this.calendarYear}-${String(this.calendarMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayTasks = tasksByDate[dateStr] || [];
      const isToday = dateStr === todayStr;
      const taskDots = dayTasks.slice(0, 4).map(t =>
        `<span class="cal-task-dot ${t.priority} ${t.completed ? 'done' : ''}" title="${this.escapeHTML(t.title)}"></span>`
      ).join('');
      const more = dayTasks.length > 4 ? `<span class="cal-more">+${dayTasks.length - 4}</span>` : '';
      html += `
        <div class="calendar-day ${isToday ? 'today' : ''}" data-date="${dateStr}" onclick="app.onCalendarDayClick('${dateStr}')">
          <span class="cal-day-num">${d}</span>
          <div class="cal-task-dots">${taskDots}${more}</div>
        </div>
      `;
    }
    this.calendarGrid.innerHTML = html;
  }

  onCalendarDayClick(dateStr) {
    this.activeFilters.quickView = null;
    document.querySelectorAll('.quick-view-btn').forEach(b => b.classList.remove('active'));
    this.activeFilters.search = '';
    this.searchInput.value = '';
    this.activeFilters.status = 'all';
    document.querySelectorAll('.filter-btn[data-filter-type="status"]').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-filter-val') === 'all');
    });
    this.switchView('tasks');
    const matching = this.tasks.filter(t => t.due === dateStr && !t.archived);
    if (matching.length === 1) {
      this.editTask(matching[0].id);
    } else if (matching.length === 0) {
      this.resetTaskForm();
      this.taskDueInput.value = dateStr;
      this.taskFormCard.classList.remove('collapsed');
      this.taskTitleInput.focus();
      this.showToast(`Create task for ${dateStr}`, 'info', 2500);
    } else {
      this.activeFilters.search = dateStr.slice(5);
      this.searchInput.value = dateStr.slice(5);
      this.render();
      this.showToast(`${matching.length} tasks on this day`, 'info');
    }
  }

  parseTags(str) {
    if (!str || !str.trim()) return [];
    return [...new Set(str.split(',').map(t => t.trim().toLowerCase()).filter(Boolean))];
  }

  migrateTask(task, index) {
    const boardColumn = task.boardColumn ?? (task.completed ? 'done' : 'todo');
    return {
      ...task,
      order: task.order ?? index,
      starred: task.starred ?? false,
      pinned: task.pinned ?? false,
      tags: task.tags ?? [],
      completedAt: task.completedAt ?? null,
      archived: task.archived ?? false,
      boardColumn,
      repeat: task.repeat ?? 'none',
      estimateMinutes: task.estimateMinutes ?? null,
      timeSpentMinutes: task.timeSpentMinutes ?? 0,
      reminder: task.reminder ?? null,
      blockedBy: task.blockedBy ?? null
    };
  }

  // --- CELEBRATION EFFECTS ---
  triggerConfetti() {
    try {
      const canvas = document.createElement('canvas');
      canvas.style.position = 'fixed';
      canvas.style.top = '0';
      canvas.style.left = '0';
      canvas.style.width = '100vw';
      canvas.style.height = '100vh';
      canvas.style.pointerEvents = 'none';
      canvas.style.zIndex = '9999';
      document.body.appendChild(canvas);

      const ctx = canvas.getContext('2d');
      // Account for high-density displays
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width = window.innerWidth * dpr;
      const height = canvas.height = window.innerHeight * dpr;
      ctx.scale(dpr, dpr);

      const clientWidth = window.innerWidth;
      const clientHeight = window.innerHeight;

      const particles = [];
      const colors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];

      // Generate burst particles from the bottom-middle
      for (let i = 0; i < 110; i++) {
        particles.push({
          x: clientWidth / 2,
          y: clientHeight + 10,
          vx: (Math.random() - 0.5) * 16,
          vy: -Math.random() * 18 - 8,
          size: Math.random() * 8 + 4,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 8
        });
      }

      const gravity = 0.4;
      const startTime = Date.now();

      const animate = () => {
        ctx.clearRect(0, 0, width, height);

        let active = false;
        particles.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += gravity;
          p.rotation += p.rotationSpeed;

          // Render falling particles that remain on screen
          if (p.y < clientHeight + 20 && p.x > -20 && p.x < clientWidth + 20) {
            active = true;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate((p.rotation * Math.PI) / 180);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            ctx.restore();
          }
        });

        // Run animation for up to 2.2 seconds
        if (active && Date.now() - startTime < 2200) {
          requestAnimationFrame(animate);
        } else {
          document.body.removeChild(canvas);
        }
      };

      animate();
    } catch (e) {
      console.error("Confetti rendering failed: ", e);
    }
  }

  // --- FOCUS TIMER MODULE ---
  initTimerUI() {
    this.updateTimerDisplay();
  }

  updateTimerDisplay() {
    const minutes = Math.floor(this.timerTimeLeft / 60);
    const seconds = this.timerTimeLeft % 60;
    this.timerTime.innerText = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  toggleTimer() {
    if (this.isTimerRunning) {
      clearInterval(this.timerInterval);
      this.isTimerRunning = false;
      this.timerPlayIcon.classList.remove('hidden');
      this.timerPauseIcon.classList.add('hidden');
    } else {
      this.isTimerRunning = true;
      this.timerPlayIcon.classList.add('hidden');
      this.timerPauseIcon.classList.remove('hidden');
      
      this.timerInterval = setInterval(() => {
        if (this.timerTimeLeft > 0) {
          this.timerTimeLeft--;
          this.updateTimerDisplay();
        } else {
          clearInterval(this.timerInterval);
          this.isTimerRunning = false;
          this.timerPlayIcon.classList.remove('hidden');
          this.timerPauseIcon.classList.add('hidden');
          this.playTimerAlert();
          if (this.timerLinkedTaskId) {
            const linked = this.tasks.find(t => t.id === this.timerLinkedTaskId);
            if (linked) {
              const mins = Math.round(this.timerPresetTime / 60);
              linked.timeSpentMinutes = (linked.timeSpentMinutes || 0) + mins;
              this.saveTasksToStorage();
            }
          }
          this.showToast('Focus session complete! Take a break.', 'success', 5000);
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('AeroTask Focus Timer', { body: 'Session complete — time for a break!' });
          }
          this.timerTimeLeft = this.timerPresetTime;
          this.updateTimerDisplay();
        }
      }, 1000);
    }
  }

  resetTimer() {
    clearInterval(this.timerInterval);
    this.isTimerRunning = false;
    this.timerTimeLeft = this.timerPresetTime;
    this.timerPlayIcon.classList.remove('hidden');
    this.timerPauseIcon.classList.add('hidden');
    this.updateTimerDisplay();
  }

  playTimerAlert() {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      
      const playBeep = (time, freq, duration) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.15, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
        
        osc.start(time);
        osc.stop(time + duration);
      };

      const now = audioCtx.currentTime;
      playBeep(now, 880, 0.15);
      playBeep(now + 0.2, 880, 0.15);
      playBeep(now + 0.4, 1200, 0.3);
    } catch (e) {
      console.warn("Audio warning synthesizer failed to initialize: ", e);
    }
  }

  // --- EXPORT & IMPORT MODULE ---
  exportData() {
    const backupObj = {
      version: 4,
      tasks: this.tasks,
      categories: this.categories,
      activityLog: this.activityLog,
      templates: this.templates,
      filterPresets: this.filterPresets,
      settings: this.settings
    };
    
    const blob = new Blob([JSON.stringify(backupObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `aerotask_workspace_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        
        if (data && Array.isArray(data.tasks) && Array.isArray(data.categories)) {
          this.tasks = data.tasks.map((t, i) => this.migrateTask(t, i));
          this.categories = data.categories;
          if (Array.isArray(data.activityLog)) this.activityLog = data.activityLog;
          if (data.settings) this.settings = { ...this.settings, ...data.settings };
          if (Array.isArray(data.templates)) this.templates = data.templates;
          if (Array.isArray(data.filterPresets)) this.filterPresets = data.filterPresets;
          
          this.saveSettings();
          localStorage.setItem('aerotask_templates', JSON.stringify(this.templates));
          localStorage.setItem('aerotask_filter_presets', JSON.stringify(this.filterPresets));
          this.saveTasksToStorage();
          this.saveCategoriesToStorage();
          localStorage.setItem('aerotask_activity', JSON.stringify(this.activityLog));
          this.render();
          
          this.showToast('Workspace data successfully restored', 'success');
        } else {
          throw new Error("Invalid schema format.");
        }
      } catch (err) {
        this.showToast('Invalid backup file', 'error');
      }
    };
    
    reader.readAsText(file);
    event.target.value = '';
  }

  // --- THEME ---
  loadTheme() {
    if (this.settings?.themeMode) {
      this.applyThemeFromSettings();
    } else {
      const savedTheme = localStorage.getItem('aerotask_theme') || 'dark';
      document.documentElement.setAttribute('data-theme', savedTheme);
    }
  }

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const newTheme = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    this.settings.themeMode = newTheme;
    this.saveSettings();
    localStorage.setItem('aerotask_theme', newTheme);
  }

  // --- VIEW TOGGLER ---
  switchView(viewType) {
    this.currentActiveView = viewType;
    const btns = {
      tasks: this.btnViewTasks,
      kanban: this.btnViewKanban,
      calendar: this.btnViewCalendar,
      matrix: this.btnViewMatrix,
      analytics: this.btnViewAnalytics
    };
    Object.entries(btns).forEach(([v, btn]) => btn?.classList.toggle('active', v === viewType));
    this.taskList.classList.toggle('hidden', viewType !== 'tasks');
    this.kanbanView?.classList.toggle('hidden', viewType !== 'kanban');
    this.calendarView?.classList.toggle('hidden', viewType !== 'calendar');
    this.matrixView?.classList.toggle('hidden', viewType !== 'matrix');
    this.analyticsView.classList.toggle('hidden', viewType !== 'analytics');
    this.emptyState.classList.add('hidden');

    if (viewType === 'tasks') this.renderTaskList();
    else if (viewType === 'kanban') this.renderKanban();
    else if (viewType === 'calendar') this.renderCalendar();
    else if (viewType === 'matrix') this.renderMatrix();
    else if (viewType === 'analytics') this.renderAnalytics();
  }

  // --- DATA LOADING & PERSISTENCE ---
  loadData() {
    const localCategories = localStorage.getItem('aerotask_categories');
    if (localCategories) {
      this.categories = JSON.parse(localCategories);
    } else {
      this.categories = [...this.defaultCategories];
      this.saveCategoriesToStorage();
    }

    const localActivity = localStorage.getItem('aerotask_activity');
    if (localActivity) {
      try { this.activityLog = JSON.parse(localActivity); } catch { this.activityLog = []; }
    }

    const localTasks = localStorage.getItem('aerotask_tasks');
    if (localTasks) {
      this.tasks = JSON.parse(localTasks).map((t, i) => this.migrateTask(t, i));
    } else {
      // Default tasks
      this.tasks = [
        {
          id: 'task-1',
          title: 'Welcome to AeroTask! 🚀',
          description: 'AeroTask is a premium workspace design. Feel free to explore features like custom tags, interactive filters, priority levels, and dynamic statistics tracker.\n\nTry editing this task or marking it completed!',
          due: new Date().toISOString().split('T')[0],
          priority: 'high',
          category: 'work',
          completed: false,
          created: Date.now() - 3600000 * 2,
          starred: true,
          tags: ['welcome', 'productivity'],
          order: 0,
          subtasks: [
            { id: 'sub-1', title: 'Explore category filters in the sidebar', completed: false },
            { id: 'sub-2', title: 'Try custom color dots in the Category Manager', completed: false },
            { id: 'sub-3', title: 'Press Ctrl+K for the command palette', completed: false }
          ]
        },
        {
          id: 'task-2',
          title: 'Organize grocery list',
          description: 'Pick up spinach, almond milk, organic berries, avocados, and whole grain sourdough bread from the farmers market.',
          due: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          priority: 'medium',
          category: 'shopping',
          completed: false,
          created: Date.now() - 3600000,
          subtasks: [
            { id: 'sub-4', title: 'Farmers market sourdough bread', completed: true },
            { id: 'sub-5', title: 'Organic avocados & berries', completed: false }
          ]
        },
        {
          id: 'task-3',
          title: 'Morning Yoga and Meditation 🧘‍♂️',
          description: 'A 20-minute flow sequence focusing on hip flexibility and mindful breathing.',
          due: new Date().toISOString().split('T')[0],
          priority: 'low',
          category: 'health',
          completed: true,
          created: Date.now() - 3600000 * 5,
          subtasks: []
        }
      ];
      this.tasks = this.tasks.map((t, i) => this.migrateTask(t, i));
      this.saveTasksToStorage();
    }
    this.checkDueNotifications();
  }

  saveTasksToStorage() {
    localStorage.setItem('aerotask_tasks', JSON.stringify(this.tasks));
  }

  saveCategoriesToStorage() {
    localStorage.setItem('aerotask_categories', JSON.stringify(this.categories));
  }

  // --- CRUD: TASKS ---
  resetTaskForm() {
    this.editingTaskId = null;
    this.taskEditId.value = '';
    this.taskForm.reset();
    
    this.formSubtasksList.innerHTML = '';
    this.taskDueInput.value = '';
    this.taskPriorityInput.value = 'medium';
    if (this.categories.length > 0) {
      this.taskCategoryInput.value = this.categories[0].id;
    }
    
    this.btnSaveTask.innerText = "Save Task";
    if (this.taskTagsInput) this.taskTagsInput.value = '';
    if (this.taskRepeatInput) this.taskRepeatInput.value = 'none';
    if (this.taskEstimateInput) this.taskEstimateInput.value = '';
    if (this.taskReminderInput) this.taskReminderInput.value = '';
    if (this.taskBlockedByInput) this.taskBlockedByInput.value = '';
    this.renderBlockedByOptions();
  }

  addSubtaskFormRow(title = '', completed = false) {
    const rowId = 'sub-input-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);
    
    const rowDiv = document.createElement('div');
    rowDiv.className = 'form-subtask-row';
    rowDiv.id = rowId;
    rowDiv.innerHTML = `
      <input type="text" placeholder="Subtask title..." value="${this.escapeHTML(title)}" class="subtask-input-field" required autocomplete="off">
      <input type="checkbox" class="subtask-comp-checkbox hidden" ${completed ? 'checked' : ''}>
      <button type="button" class="icon-btn" onclick="document.getElementById('${rowId}').remove()" style="width: 32px; height: 32px; color: var(--color-high); flex-shrink: 0;" title="Remove Subtask">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 6H5H21M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6"/>
        </svg>
      </button>
    `;
    this.formSubtasksList.appendChild(rowDiv);
    rowDiv.querySelector('.subtask-input-field').focus();
  }

  saveTask() {
    const title = this.taskTitleInput.value.trim();
    const description = this.taskDescInput.value.trim();
    const due = this.taskDueInput.value;
    const priority = this.taskPriorityInput.value;
    const category = this.taskCategoryInput.value;
    const tags = this.parseTags(this.taskTagsInput?.value || '');
    const repeat = this.taskRepeatInput?.value || 'none';
    const estimateRaw = this.taskEstimateInput?.value;
    const estimateMinutes = estimateRaw ? parseInt(estimateRaw, 10) : null;
    const reminder = this.taskReminderInput?.value || null;
    const blockedBy = this.taskBlockedByInput?.value || null;
    const editId = this.taskEditId.value;

    if (!title) return;

    const subtaskRows = this.formSubtasksList.querySelectorAll('.form-subtask-row');
    const subtasks = [];
    subtaskRows.forEach((row, index) => {
      const input = row.querySelector('.subtask-input-field');
      const compCheckbox = row.querySelector('.subtask-comp-checkbox');
      if (input && input.value.trim()) {
        subtasks.push({
          id: 'sub-' + Date.now() + '-' + index,
          title: input.value.trim(),
          completed: compCheckbox ? compCheckbox.checked : false
        });
      }
    });

    if (editId) {
      const taskIndex = this.tasks.findIndex(t => t.id === editId);
      if (taskIndex !== -1) {
        this.tasks[taskIndex] = {
          ...this.tasks[taskIndex],
          title,
          description,
          due,
          priority,
          category,
          tags,
          repeat,
          estimateMinutes,
          reminder,
          blockedBy,
          subtasks
        };
      }
    } else {
      const newTask = {
        id: 'task-' + Date.now(),
        title,
        description,
        due,
        priority,
        category,
        tags,
        starred: false,
        pinned: false,
        archived: false,
        boardColumn: 'todo',
        repeat,
        estimateMinutes,
        timeSpentMinutes: 0,
        reminder,
        blockedBy,
        order: this.tasks.length,
        completed: false,
        completedAt: null,
        created: Date.now(),
        subtasks
      };
      this.tasks.push(newTask);
    }

    this.saveTasksToStorage();
    this.resetTaskForm();
    this.taskFormCard.classList.add('collapsed');
    
    // Switch view back to list to see the task
    this.switchView('tasks');
    this.render();
  }

  editTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;

    this.editingTaskId = id;
    this.taskEditId.value = task.id;
    this.taskTitleInput.value = task.title;
    this.taskDescInput.value = task.description;
    this.taskDueInput.value = task.due;
    this.taskPriorityInput.value = task.priority;
    this.taskCategoryInput.value = task.category;
    if (this.taskTagsInput) {
      this.taskTagsInput.value = (task.tags || []).join(', ');
    }
    if (this.taskRepeatInput) this.taskRepeatInput.value = task.repeat || 'none';
    if (this.taskEstimateInput) this.taskEstimateInput.value = task.estimateMinutes || '';
    if (this.taskReminderInput) {
      this.taskReminderInput.value = task.reminder ? task.reminder.slice(0, 16) : '';
    }
    this.renderBlockedByOptions(task.id);
    if (this.taskBlockedByInput) this.taskBlockedByInput.value = task.blockedBy || '';
    
    this.formSubtasksList.innerHTML = '';
    if (task.subtasks && task.subtasks.length > 0) {
      task.subtasks.forEach(sub => {
        this.addSubtaskFormRow(sub.title, sub.completed);
      });
    }

    this.formTitle.innerText = "Edit Task";
    this.btnSaveTask.innerText = "Update Task";
    
    this.taskFormCard.classList.remove('collapsed');
    window.scrollTo({
      top: this.taskFormCard.offsetTop - 100,
      behavior: 'smooth'
    });
    this.taskTitleInput.focus();
  }

  toggleStar(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;
    task.starred = !task.starred;
    this.saveTasksToStorage();
    this.renderTaskList();
    this.showToast(task.starred ? 'Task starred' : 'Star removed', 'info', 2000);
  }

  toggleTaskCompletion(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;

    if (!task.completed && this.isTaskBlocked(task)) {
      const blocker = this.tasks.find(t => t.id === task.blockedBy);
      this.showToast(`Blocked by: ${blocker?.title || 'another task'}`, 'error');
      return;
    }

    task.completed = !task.completed;
    
    if (task.completed) {
      task.completedAt = Date.now();
      task.boardColumn = 'done';
      this.logActivity('complete', id);
      if (task.subtasks) {
        task.subtasks.forEach(s => s.completed = true);
      }
      if (task.repeat && task.repeat !== 'none') {
        this.spawnRecurringTask(task);
      }
      this.triggerConfetti();
    } else {
      task.completedAt = null;
      task.boardColumn = 'todo';
    }
    
    this.saveTasksToStorage();
    
    const taskEl = document.querySelector(`[data-task-id="${id}"]`);
    if (taskEl) {
      if (task.completed) {
        taskEl.classList.add('completed');
      } else {
        taskEl.classList.remove('completed');
      }
    }
    
    setTimeout(() => {
      this.render();
    }, 250);
  }

  toggleSubtaskCompletion(taskId, subtaskId) {
    const task = this.tasks.find(t => t.id === taskId);
    if (!task || !task.subtasks) return;

    const subtask = task.subtasks.find(s => s.id === subtaskId);
    if (!subtask) return;

    subtask.completed = !subtask.completed;
    
    // Trigger confetti if a subtask check completes the entire subtask list!
    if (subtask.completed && task.subtasks.every(s => s.completed)) {
      this.triggerConfetti();
    }

    this.saveTasksToStorage();
    this.render();
  }

  deleteTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;
    const index = this.tasks.findIndex(t => t.id === id);
    this.pushUndo({ type: 'delete', task: { ...task }, index });

    const taskEl = document.querySelector(`[data-task-id="${id}"]`);
    if (taskEl) {
      taskEl.style.transform = 'translateY(15px)';
      taskEl.style.opacity = '0';
      taskEl.style.transition = 'all 0.3s ease';
    }

    setTimeout(() => {
      this.tasks = this.tasks.filter(t => t.id !== id);
      this.selectedTaskIds.delete(id);
      this.saveTasksToStorage();
      this.render();
      this.showToast('Task deleted — Ctrl+Z to undo', 'info', 4000);
    }, 300);
  }

  // --- CRUD: CATEGORIES ---
  openCategoryModal() {
    this.categoryModal.classList.remove('hidden');
    this.catNameInput.value = '';
    this.renderCategoryModalList();
    this.catNameInput.focus();
  }

  createCategory() {
    const name = this.catNameInput.value.trim();
    if (!name) return;

    if (this.categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      this.showToast('Category name already exists', 'error');
      return;
    }

    const newCategory = {
      id: 'cat-' + Date.now(),
      name,
      color: this.selectedCategoryColor,
      isDefault: false
    };

    this.categories.push(newCategory);
    this.saveCategoriesToStorage();
    
    this.catNameInput.value = '';
    this.renderCategoryModalList();
    this.render();
    this.showToast(`Category "${name}" created`, 'success');
  }

  deleteCategory(catId) {
    const category = this.categories.find(c => c.id === catId);
    if (!category || category.isDefault) return;

    if (confirm(`Are you sure you want to delete category "${category.name}"? Tasks in this category will be reassigned to "Personal".`)) {
      this.tasks = this.tasks.map(task => {
        if (task.category === catId) {
          return { ...task, category: 'personal' };
        }
        return task;
      });

      this.categories = this.categories.filter(c => c.id !== catId);
      
      if (this.activeFilters.category === catId) {
        this.activeFilters.category = 'all';
      }

      this.saveTasksToStorage();
      this.saveCategoriesToStorage();
      
      this.renderCategoryModalList();
      this.render();
    }
  }

  // --- RENDER FUNCTIONS ---
  render() {
    this.renderCategoriesList();
    this.renderCategoryOptionsInForm();
    this.renderBlockedByOptions(this.editingTaskId);
    this.renderStatistics();
    this.renderDailyGoal();
    this.renderFilterPresets();
    this.renderTemplatesList();
    this.renderTimerTaskOptions();
    
    if (this.currentActiveView === 'tasks') this.renderTaskList();
    else if (this.currentActiveView === 'kanban') this.renderKanban();
    else if (this.currentActiveView === 'calendar') this.renderCalendar();
    else if (this.currentActiveView === 'matrix') this.renderMatrix();
    else if (this.currentActiveView === 'analytics') this.renderAnalytics();
  }

  renderCategoryOptionsInForm() {
    const currentVal = this.taskCategoryInput.value;
    
    this.taskCategoryInput.innerHTML = this.categories
      .map(c => `<option value="${c.id}">${c.name}</option>`)
      .join('');
      
    if (currentVal && this.categories.some(c => c.id === currentVal)) {
      this.taskCategoryInput.value = currentVal;
    }
  }

  renderCategoriesList() {
    let listHTML = `
      <button class="filter-btn ${this.activeFilters.category === 'all' ? 'active' : ''}" data-cat-id="all">
        <span class="dot" style="background-color: var(--text-muted)"></span> All Categories
        <span class="count-badge">${this.tasks.filter(t => !t.archived).length}</span>
      </button>
    `;

    this.categories.forEach(cat => {
      const taskCount = this.tasks.filter(t => t.category === cat.id && !t.archived).length;
      const isActive = this.activeFilters.category === cat.id;
      listHTML += `
        <button class="filter-btn ${isActive ? 'active' : ''}" data-cat-id="${cat.id}">
          <span class="dot" style="background-color: ${cat.color}"></span> ${cat.name}
          <span class="count-badge">${taskCount}</span>
        </button>
      `;
    });

    this.categoriesFilterList.innerHTML = listHTML;

    this.categoriesFilterList.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const catId = e.currentTarget.getAttribute('data-cat-id');
        this.activeFilters.category = catId;
        this.render();
      });
    });
  }

  renderCategoryModalList() {
    let listHTML = '';

    this.categories.forEach(cat => {
      listHTML += `
        <div class="modal-category-item">
          <div class="cat-info-tag">
            <span class="cat-color-preview" style="background-color: ${cat.color}"></span>
            <span>${cat.name}</span>
          </div>
          ${!cat.isDefault ? `
            <button class="icon-btn delete-cat-btn" data-cat-id="${cat.id}" style="width: 28px; height: 28px; border-radius: 6px;" title="Delete Category" type="button">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 6H5H21M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6"/>
              </svg>
            </button>
          ` : `<span class="stat-badge warning" style="font-size: 0.65rem; padding: 2px 6px;">System</span>`}
        </div>
      `;
    });

    this.modalCategoriesList.innerHTML = listHTML;

    this.modalCategoriesList.querySelectorAll('.delete-cat-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const catId = e.currentTarget.getAttribute('data-cat-id');
        this.deleteCategory(catId);
      });
    });
  }

  renderTaskList() {
    const filteredTasks = this.sortTasks(this.getFilteredTasks());

    if (filteredTasks.length === 0) {
      this.taskList.innerHTML = '';
      this.emptyState.classList.remove('hidden');
      return;
    }

    this.emptyState.classList.add('hidden');

    this.taskList.innerHTML = filteredTasks.map(task => {
      const category = this.categories.find(c => c.id === task.category) || { name: 'None', color: '#64748b' };
      
      // Calculate smart countdown
      let formattedDue = '';
      let isOverdue = false;
      let dateLabel = '';
      
      if (task.due) {
        const dateObj = new Date(task.due + 'T00:00:00');
        formattedDue = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(task.due + 'T00:00:00');
        const diffTime = due.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        isOverdue = diffDays < 0 && !task.completed;
        
        if (diffDays === 0) {
          dateLabel = 'Due Today';
        } else if (diffDays === 1) {
          dateLabel = 'Due Tomorrow';
        } else if (diffDays === -1) {
          dateLabel = 'Due Yesterday';
        } else if (diffDays < -1) {
          dateLabel = `${Math.abs(diffDays)} days overdue`;
        } else {
          dateLabel = `${diffDays} days left`;
        }
      }

      // Compile Subtasks HTML
      let subtasksHTML = '';
      if (task.subtasks && task.subtasks.length > 0) {
        const subComp = task.subtasks.filter(s => s.completed).length;
        const subTotal = task.subtasks.length;
        const subPercentage = subTotal > 0 ? Math.round((subComp / subTotal) * 100) : 0;
        
        const listItemsHTML = task.subtasks.map(sub => `
          <div class="task-subtask-item ${sub.completed ? 'completed' : ''}" onclick="app.toggleSubtaskCompletion('${task.id}', '${sub.id}')">
            <span class="task-subtask-checkbox">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </span>
            <span>${this.escapeHTML(sub.title)}</span>
          </div>
        `).join('');

        subtasksHTML = `
          <div class="task-subtasks-container">
            <div class="task-subtasks-header">
              <span>Checklist: ${subComp}/${subTotal} completed</span>
              <div class="task-subtasks-progress-bar">
                <div class="task-subtasks-progress-fill" style="width: ${subPercentage}%"></div>
              </div>
            </div>
            <div class="task-subtasks-list-items">
              ${listItemsHTML}
            </div>
          </div>
        `;
      }

      const tagsHTML = (task.tags && task.tags.length > 0)
        ? task.tags.map(tag => `<span class="meta-tag tag-pill">#${this.escapeHTML(tag)}</span>`).join('')
        : '';

      const isSelected = this.selectedTaskIds.has(task.id);
      const dragEnabled = this.currentSort === 'manual';
      const blocked = this.isTaskBlocked(task);
      const tracking = this.timeTrackingTaskId === task.id;

      return `
        <div class="task-card-item glass-card ${task.completed ? 'completed' : ''} ${isSelected ? 'selected' : ''} ${task.starred ? 'starred' : ''} ${task.pinned ? 'pinned' : ''} ${blocked ? 'is-blocked' : ''}" 
             data-task-id="${task.id}" 
             onclick="app.openTaskDetail('${task.id}')"
             ${dragEnabled ? `draggable="true" ondragstart="event.stopPropagation(); app.handleDragStart(event, '${task.id}')" ondragend="event.currentTarget.classList.remove('dragging')"` : ''}>
          ${task.pinned ? '<span class="pin-indicator" title="Pinned">📌</span>' : ''}
          <div class="task-priority-stripe ${task.priority}"></div>
          
          ${dragEnabled ? `<div class="drag-handle" title="Drag to reorder"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg></div>` : ''}

          <label class="bulk-select-wrap" onclick="event.stopPropagation()">
            <input type="checkbox" class="bulk-checkbox" ${isSelected ? 'checked' : ''} onchange="app.toggleTaskSelection('${task.id}')">
          </label>
          
          <div class="checkbox-wrapper" onclick="event.stopPropagation()">
            <button class="custom-checkbox" onclick="app.toggleTaskCompletion('${task.id}')" aria-label="Toggle completed" ${blocked ? 'disabled style="opacity:0.4"' : ''}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </button>
          </div>

          <div class="task-details">
            <div class="task-title-row">
              <span class="task-title-text">${this.escapeHTML(task.title)}</span>
              <button type="button" class="star-btn ${task.starred ? 'active' : ''}" onclick="event.stopPropagation(); app.toggleStar('${task.id}')" title="Star task" aria-label="Star task">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="${task.starred ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </button>
            </div>
            
            ${task.description ? `<p class="task-desc-text">${this.escapeHTML(task.description)}</p>` : ''}
            
            ${subtasksHTML}

            <div class="task-meta-row" style="margin-top: 0.25rem;">
              <span class="meta-tag" style="border-color: rgba(${this.hexToRgb(category.color)}, 0.3); background: rgba(${this.hexToRgb(category.color)}, 0.08); color: ${category.color}">
                ${category.name}
              </span>
              <span class="meta-tag priority-${task.priority}">
                ${task.priority.toUpperCase()}
              </span>
              ${tagsHTML}
              ${task.repeat && task.repeat !== 'none' ? `<span class="meta-tag repeat-tag">↻ ${task.repeat}</span>` : ''}
              ${task.estimateMinutes ? `<span class="meta-tag estimate-tag">⏱ ${task.estimateMinutes}m</span>` : ''}
              ${task.timeSpentMinutes ? `<span class="meta-tag time-spent-tag">⌛ ${task.timeSpentMinutes}m logged</span>` : ''}
              ${tracking ? '<span class="meta-tag tracking-tag">● Tracking</span>' : ''}
              ${blocked ? '<span class="meta-tag blocked-tag">🔒 Blocked</span>' : ''}
              ${task.archived ? `<span class="meta-tag archived-tag">Archived</span>` : ''}
              ${task.due ? `
                <span class="meta-tag due-date ${isOverdue ? 'overdue' : ''}">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 4px; display: inline; vertical-align: middle;">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                    <line x1="16" y1="2" x2="16" y2="6"/>
                    <line x1="8" y1="2" x2="8" y2="6"/>
                    <line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                  ${dateLabel} (${formattedDue})
                </span>
              ` : ''}
            </div>
          </div>

          <div class="task-actions" onclick="event.stopPropagation()">
            <button class="icon-btn" onclick="app.toggleTimeTracking('${task.id}')" title="Track time" style="width: 32px; height: 32px; ${tracking ? 'color: var(--color-success)' : ''}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
            </button>
            <button class="icon-btn" onclick="app.togglePin('${task.id}')" title="Pin" style="width: 32px; height: 32px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="${task.pinned ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M12 2l3 7h7l-5.5 4 2 7-6.5-4.5L6 20l2-7L2 9h7z"/></svg>
            </button>
            <button class="icon-btn" onclick="app.duplicateTask('${task.id}')" title="Duplicate" style="width: 32px; height: 32px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
              </svg>
            </button>
            ${task.archived
              ? `<button class="icon-btn" onclick="app.unarchiveTask('${task.id}')" title="Restore" style="width: 32px; height: 32px;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1015.5-6.7M3 3v6h6"/></svg>
                </button>`
              : `<button class="icon-btn" onclick="app.archiveTask('${task.id}')" title="Archive" style="width: 32px; height: 32px;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8v13H3V8M1 3h22v5H1zM10 12h4"/></svg>
                </button>`}
            <button class="icon-btn" onclick="app.editTask('${task.id}')" title="Edit Task" style="width: 32px; height: 32px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 20H21M16.5 3.5L20.5 7.5L7 21H3V17L16.5 3.5Z" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <button class="icon-btn" onclick="app.deleteTask('${task.id}')" title="Delete Task" style="width: 32px; height: 32px; color: var(--color-high);">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 6H5H21M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  renderStatistics() {
    const activeTasks = this.tasks.filter(t => !t.archived);
    const total = activeTasks.length;
    const completed = activeTasks.filter(t => t.completed).length;
    const pending = total - completed;
    
    const todayStr = new Date().toISOString().split('T')[0];
    const overdue = activeTasks.filter(t => t.due && t.due < todayStr && !t.completed).length;
    const streak = this.calculateStreak();
    
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    this.statProgressText.innerText = `${percentage}%`;
    this.statProgressFill.style.width = `${percentage}%`;
    this.statPendingCount.innerText = pending;
    this.statCompletedCount.innerText = completed;
    this.statOverdueCount.innerText = overdue;
    if (this.statStreakCount) {
      this.statStreakCount.innerText = streak;
      if (this.statStreakBadge) {
        this.statStreakBadge.innerText = streak >= 7 ? 'On Fire!' : streak > 0 ? 'Day Streak' : 'Start Today';
        this.statStreakBadge.className = streak >= 7 ? 'stat-badge warning' : streak > 0 ? 'stat-badge success' : 'stat-badge warning';
      }
    }
    
    if (overdue > 0) {
      this.statOverdueCount.classList.add('text-error');
      this.statOverdueBadge.className = 'stat-badge error';
      this.statOverdueBadge.innerText = 'Overdue Action';
    } else {
      this.statOverdueCount.classList.remove('text-error');
      this.statOverdueBadge.className = 'stat-badge success';
      this.statOverdueBadge.innerText = 'No Alert';
    }
  }

  renderAnalytics() {
    const total = this.tasks.length;
    const completed = this.tasks.filter(t => t.completed).length;
    
    // 1. Render Progress Ring
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    // Circumference = 2 * PI * r (50) = 314.159
    const circumference = 314.159;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;
    
    this.analyticsRingFill.style.strokeDashoffset = strokeDashoffset;
    this.analyticsRingText.innerText = `${percentage}%`;

    // 2. Render Category metrics
    let catBarsHTML = '';
    this.categories.forEach(cat => {
      const catTasks = this.tasks.filter(t => t.category === cat.id);
      const catTasksTotal = catTasks.length;
      const catTasksCompleted = catTasks.filter(t => t.completed).length;
      const catPercentage = catTasksTotal > 0 ? Math.round((catTasksCompleted / catTasksTotal) * 100) : 0;
      
      catBarsHTML += `
        <div class="analytics-bar-row">
          <div class="analytics-bar-info">
            <span class="analytics-bar-label">${cat.name}</span>
            <span class="analytics-bar-count">${catTasksCompleted}/${catTasksTotal} (${catPercentage}%)</span>
          </div>
          <div class="analytics-bar-track">
            <div class="analytics-bar-fill" style="width: ${catPercentage}%; background-color: ${cat.color}"></div>
          </div>
        </div>
      `;
    });
    this.analyticsCategoriesBars.innerHTML = catBarsHTML || '<p class="modal-help-text">Create tasks to view categories load.</p>';

    // 3. Render Priority load columns
    const highCount = this.tasks.filter(t => t.priority === 'high' && !t.completed).length;
    const medCount = this.tasks.filter(t => t.priority === 'medium' && !t.completed).length;
    const lowCount = this.tasks.filter(t => t.priority === 'low' && !t.completed).length;
    
    const maxVal = Math.max(highCount, medCount, lowCount, 1);
    
    const highHeight = (highCount / maxVal) * 100;
    const medHeight = (medCount / maxVal) * 100;
    const lowHeight = (lowCount / maxVal) * 100;

    this.analyticsPrioritiesChart.innerHTML = `
      <div class="priority-col-item">
        <span class="priority-col-val">${highCount}</span>
        <div class="priority-col-track">
          <div class="priority-col-fill high" style="height: ${highHeight}%"></div>
        </div>
        <span class="priority-col-label">High</span>
      </div>
      <div class="priority-col-item">
        <span class="priority-col-val">${medCount}</span>
        <div class="priority-col-track">
          <div class="priority-col-fill medium" style="height: ${medHeight}%"></div>
        </div>
        <span class="priority-col-label">Med</span>
      </div>
      <div class="priority-col-item">
        <span class="priority-col-val">${lowCount}</span>
        <div class="priority-col-track">
          <div class="priority-col-fill low" style="height: ${lowHeight}%"></div>
        </div>
        <span class="priority-col-label">Low</span>
      </div>
    `;

    this.renderActivityHeatmap();
  }

  renderActivityHeatmap() {
    if (!this.analyticsHeatmap) return;

    const weeks = 12;
    const daysPerWeek = 7;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const countsByDay = {};
    this.activityLog
      .filter(a => a.type === 'complete')
      .forEach(a => {
        const d = new Date(a.timestamp);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        countsByDay[key] = (countsByDay[key] || 0) + 1;
      });

    this.tasks.filter(t => t.completed && t.completedAt).forEach(t => {
      const d = new Date(t.completedAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      countsByDay[key] = (countsByDay[key] || 0) + 1;
    });

    const maxCount = Math.max(1, ...Object.values(countsByDay));
    let html = '<div class="heatmap-grid">';

    for (let w = weeks - 1; w >= 0; w--) {
      html += '<div class="heatmap-week">';
      for (let d = 0; d < daysPerWeek; d++) {
        const date = new Date(today);
        date.setDate(date.getDate() - (w * 7 + (6 - d)));
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        const count = countsByDay[key] || 0;
        const level = count === 0 ? 0 : Math.min(4, Math.ceil((count / maxCount) * 4));
        const label = `${date.toLocaleDateString()}: ${count} completion(s)`;
        html += `<span class="heatmap-cell level-${level}" title="${label}" data-count="${count}"></span>`;
      }
      html += '</div>';
    }
    html += '</div>';
    this.analyticsHeatmap.innerHTML = html;
  }

  // --- UTILITIES ---
  escapeHTML(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  hexToRgb(hex) {
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    hex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);

    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '100, 116, 139';
  }
}

// Instantiate App globally
let app;
document.addEventListener('DOMContentLoaded', () => {
  app = new AeroTaskApp();
  window.app = app;
});
