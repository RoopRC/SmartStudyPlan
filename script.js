// ============================================================
//  STATIC DATA
// ============================================================
const QUOTES = [
  {text:"The secret of getting ahead is getting started.",author:"Mark Twain"},
  {text:"Success is the sum of small efforts, repeated day in and day out.",author:"Robert Collier"},
  {text:"Education is not the filling of a pail, but the lighting of a fire.",author:"W.B. Yeats"},
  {text:"The beautiful thing about learning is that no one can take it away from you.",author:"B.B. King"},
  {text:"Study hard, for the well is deep, and our brains are shallow.",author:"Richard Baxter"},
  {text:"An investment in knowledge pays the best interest.",author:"Benjamin Franklin"},
  {text:"The more that you read, the more things you will know.",author:"Dr. Seuss"},
  {text:"Learning is a treasure that will follow its owner everywhere.",author:"Chinese Proverb"}
];

const BRANCHES = [
  {id:"cse",name:"Computer Science Engineering",short:"CSE",icon:"💻",subjects:[
    {name:"Data Structures",diff:9},{name:"Operating Systems",diff:8},{name:"Computer Networks",diff:8},
    {name:"DBMS",diff:7},{name:"Software Engineering",diff:6},{name:"Artificial Intelligence",diff:8}
  ]},
  {id:"ece",name:"Electronics & Communication",short:"ECE",icon:"📡",subjects:[
    {name:"Digital Electronics",diff:8},{name:"Analog Circuits",diff:9},{name:"Signals & Systems",diff:9},
    {name:"Communication Systems",diff:8},{name:"Microprocessors",diff:7},{name:"VLSI Design",diff:8}
  ]},
  {id:"mech",name:"Mechanical Engineering",short:"MECH",icon:"⚙️",subjects:[
    {name:"Thermodynamics",diff:9},{name:"Fluid Mechanics",diff:8},{name:"Machine Design",diff:8},
    {name:"Manufacturing Processes",diff:6},{name:"Engineering Mechanics",diff:7}
  ]},
  {id:"civil",name:"Civil Engineering",short:"CIVIL",icon:"🏗️",subjects:[
    {name:"Structural Engineering",diff:9},{name:"Geotechnical Engineering",diff:8},
    {name:"Transportation Engineering",diff:7},{name:"Environmental Engineering",diff:6},
    {name:"Concrete Technology",diff:7}
  ]},
  {id:"eee",name:"Electrical Engineering",short:"EEE",icon:"⚡",subjects:[
    {name:"Power Systems",diff:9},{name:"Control Systems",diff:9},{name:"Electrical Machines",diff:8},
    {name:"Power Electronics",diff:8},{name:"Network Analysis",diff:7}
  ]}
];

// ============================================================
//  AUTH  &  PER-USER KEY SCOPING
// ============================================================

// Active session — set by loadSession() before ANY data is touched
let CURRENT_USER = null;

/**
 * uk(key)  =  "user-scoped key"
 *
 * Every localStorage call MUST go through uk() so data is
 * stored under: "sos|<userId>|<key>"
 *
 * userId is a UUID generated at signup time — NOT the email.
 * This means:
 *   • Two students with the same email → different UIDs → different data buckets
 *   • Every Guest login gets a fresh UUID → guests never share data
 *   • No silent fallback — if CURRENT_USER is missing, we throw
 */
function uk(key) {
  if (!CURRENT_USER || !CURRENT_USER.userId) {
    throw new Error('[StudyOS] uk() called before session loaded. key=' + key);
  }
  return 'sos|' + CURRENT_USER.userId + '|' + key;
}

// ── Session load & auth guard ──
function loadSession() {
  var raw = localStorage.getItem('so_session');
  if (!raw) { window.location.replace('login.html'); return false; }
  var s;
  try { s = JSON.parse(raw); } catch(e) { window.location.replace('login.html'); return false; }
  if (!s || !s.loggedIn || !s.userId) {
    window.location.replace('login.html');
    return false;
  }
  CURRENT_USER = s;

  // Fill sidebar user card
  var elName  = document.getElementById('sidebarName');
  var elEmail = document.getElementById('sidebarEmail');
  var elAv    = document.getElementById('sidebarAvatar');
  if (elName)  elName.textContent  = s.name  || 'Student';
  if (elEmail) elEmail.textContent = s.email || '';
  if (elAv)    elAv.textContent    = (s.name || 'S')[0].toUpperCase();
  return true;
}

function handleLogout() {
  if (!confirm('Sign out of StudyOS?')) return;
  localStorage.removeItem('so_session');
  window.location.href = 'login.html';
}

// ============================================================
//  PER-USER DATA  (empty until loadUserData() fills them)
// ============================================================
let tasks          = [];
let streakData     = {};
let settings       = { dark: true, name: 'Student' };
let selectedBranch = null;
let weeklyHours    = [0,0,0,0,0,0,0];
let subjectHours   = {};
let pomoSessionsDone = 0;
let pomoBreaksTaken  = 0;
let pomoMinsFocused  = 0;

function loadUserData() {
  // All reads scoped to CURRENT_USER.userId via uk()
  tasks          = JSON.parse(localStorage.getItem(uk('tasks'))    || '[]');
  streakData     = JSON.parse(localStorage.getItem(uk('streak'))   || '{}');
  settings       = JSON.parse(localStorage.getItem(uk('settings')) || '{"dark":true,"name":"Student"}');
  selectedBranch = localStorage.getItem(uk('branch'))              || null;
  weeklyHours    = JSON.parse(localStorage.getItem(uk('weekly'))   || '[0,0,0,0,0,0,0]');
  subjectHours   = JSON.parse(localStorage.getItem(uk('subhours')) || '{}');
  pomoSessionsDone = parseInt(localStorage.getItem(uk('pomo_sessions')) || '0', 10);
  pomoBreaksTaken  = parseInt(localStorage.getItem(uk('pomo_breaks'))   || '0', 10);
  pomoMinsFocused  = parseInt(localStorage.getItem(uk('pomo_minsf'))    || '0', 10);

  // Always show real name from session in the UI
  settings.name = CURRENT_USER.name || settings.name || 'Student';
  if (settings.dark === undefined || settings.dark === null) settings.dark = true;
}

// ── All writes also scoped via uk() ──
function saveSettings()  { localStorage.setItem(uk('settings'), JSON.stringify(settings)); }
function saveTasks()     { localStorage.setItem(uk('tasks'),    JSON.stringify(tasks)); }
function saveStreak()    { localStorage.setItem(uk('streak'),   JSON.stringify(streakData)); }
function saveWeekly()    { localStorage.setItem(uk('weekly'),   JSON.stringify(weeklyHours)); }
function saveSubHours()  { localStorage.setItem(uk('subhours'), JSON.stringify(subjectHours)); }

function exportData() {
  var d = { user: CURRENT_USER.email, tasks, streakData, settings, weeklyHours, subjectHours };
  var a = document.createElement('a');
  a.href     = 'data:application/json,' + encodeURIComponent(JSON.stringify(d, null, 2));
  a.download = 'studyos_' + (CURRENT_USER.email || 'data') + '.json';
  a.click();
}

function clearAllData() {
  if (!confirm('Clear ALL your study data? This cannot be undone.')) return;
  // Only deletes keys belonging to THIS user — other students unaffected
  var prefix = 'sos|' + CURRENT_USER.userId + '|';
  Object.keys(localStorage)
    .filter(function(k) { return k.startsWith(prefix); })
    .forEach(function(k) { localStorage.removeItem(k); });
  location.reload();
}

// ============================================================
//  UI RUNTIME STATE
// ============================================================
let editingTaskId  = null;
let dragSrcIndex   = null;
let chartInstances = {};
let pomoDuration   = 25 * 60;
let pomoElapsed    = 0;
let pomoRunning    = false;
let pomoInterval   = null;
let pomoMode       = 'focus';

// ============================================================
//  INIT
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
  // 1) Auth — sets CURRENT_USER or redirects
  if (!loadSession()) return;

  // 2) Load only THIS user's data
  loadUserData();

  // 3) Paint the UI
  applyTheme();
  loadSettingsUI();
  renderAll();
  initBranchGrid();
  initPomodoro();
  initStreakCalendar();
  showRandomQuote();
  updateAvatarLabel();
  renderAnalytics();

  // 4) Mobile sidebar: close on outside click
  document.addEventListener('click', function(e) {
    var sb = document.getElementById('sidebar');
    if (window.innerWidth < 768 &&
        sb.classList.contains('open') &&
        !sb.contains(e.target) &&
        !e.target.closest('.hamburger')) {
      sb.classList.remove('open');
    }
  });
});

// ============================================================
//  NAVIGATION
// ============================================================
document.querySelectorAll('.nav-item').forEach(function(item) {
  item.addEventListener('click', function() {
    navigate(item.dataset.page);
    if (window.innerWidth < 768)
      document.getElementById('sidebar').classList.remove('open');
  });
});

function navigate(page) {
  document.querySelectorAll('.page').forEach(function(p) { p.classList.remove('active'); });
  document.querySelectorAll('.nav-item').forEach(function(n) { n.classList.remove('active'); });
  document.getElementById('page-' + page).classList.add('active');
  document.querySelector('.nav-item[data-page="' + page + '"]').classList.add('active');
  var titles = {
    dashboard:'Dashboard', planner:'Study Planner', tasks:'Task Manager',
    timer:'Pomodoro Timer', analytics:'Study Analytics', settings:'Settings'
  };
  document.getElementById('pageTitle').textContent = titles[page] || page;
  if (page === 'analytics') setTimeout(function() { renderAnalytics(); }, 50);
  if (page === 'dashboard')  setTimeout(function() { renderWeeklyChart(); }, 50);
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ============================================================
//  THEME
// ============================================================
function applyTheme() {
  document.body.classList.toggle('light', !settings.dark);
  var icon  = document.getElementById('themeIcon');
  var label = document.getElementById('themeLabel');
  var sw    = document.getElementById('themeToggleSwitch');
  if (settings.dark) {
    if (icon)  icon.textContent  = '🌙';
    if (label) label.textContent = 'Dark Mode';
    if (sw)    sw.classList.add('on');
  } else {
    if (icon)  icon.textContent  = '☀️';
    if (label) label.textContent = 'Light Mode';
    if (sw)    sw.classList.remove('on');
  }
}

function toggleTheme() {
  settings.dark = !settings.dark;
  saveSettings();
  applyTheme();
  setTimeout(function() { renderWeeklyChart(); renderAnalytics(); }, 100);
}

// ============================================================
//  SETTINGS PAGE
// ============================================================
function loadSettingsUI() {
  var ni = document.getElementById('nameInput');
  if (ni) ni.value = settings.name || CURRENT_USER.name || 'Student';
}

function saveName() {
  var val = (document.getElementById('nameInput').value || '').trim();
  settings.name = val || 'Student';
  saveSettings();
  updateAvatarLabel();
  var nameEl = document.getElementById('sidebarName');
  if (nameEl) nameEl.textContent = settings.name;
}

function updateAvatarLabel() {
  var letter = (settings.name || CURRENT_USER && CURRENT_USER.name || 'S')[0].toUpperCase();
  var el  = document.getElementById('avatarEl');
  var pd  = document.getElementById('pdAvatar');
  var sb  = document.getElementById('sidebarAvatar');
  if (el) el.textContent = letter;
  if (pd) pd.textContent = letter;
  if (sb) sb.textContent = letter;
}

// ============================================================
//  DASHBOARD
// ============================================================
function renderAll() {
  var total   = tasks.length;
  var done    = tasks.filter(function(t) { return t.completed; }).length;
  var pending = total - done;
  var hours   = Object.values(subjectHours).reduce(function(a, b) { return a + (b || 0); }, 0);
  var streak  = getCurrentStreak();

  document.getElementById('st-total').textContent    = total;
  document.getElementById('st-done').textContent     = done;
  document.getElementById('st-pending').textContent  = pending;
  document.getElementById('st-hours').textContent    = Math.round(hours * 10) / 10;
  document.getElementById('st-streak').textContent   = streak;
  document.getElementById('streakBadge').textContent = streak;

  var pct = total ? Math.round((done / total) * 100) : 0;
  document.getElementById('progressFill').style.width  = pct + '%';
  document.getElementById('progressPct').textContent   = pct + '%';
  document.getElementById('progressLabel').textContent = done + ' / ' + total;

  renderTodayTasks();
  renderWeeklyChart();
  renderTasks();
  updateSubjectFilter();
}

function showRandomQuote() {
  var q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  document.getElementById('quoteText').textContent   = q.text;
  document.getElementById('quoteAuthor').textContent = '— ' + q.author;
}

function renderTodayTasks() {
  var today     = new Date().toISOString().split('T')[0];
  var todayT    = tasks.filter(function(t) { return t.deadline === today; });
  var container = document.getElementById('todayTasks');
  if (!todayT.length) {
    container.innerHTML = '<div style="color:var(--text2);font-size:13px;padding:8px 0;">No tasks due today 🎉</div>';
  } else {
    container.innerHTML = todayT.map(function(t) {
      return '<div class="today-task">' +
        '<div class="today-dot" style="background:' +
          (t.priority==='high'?'var(--danger)':t.priority==='low'?'var(--success)':'var(--warning)') + '"></div>' +
        '<span style="flex:1;' + (t.completed ? 'text-decoration:line-through;opacity:0.6' : '') + '">' + t.title + '</span>' +
        '<span style="font-size:11px;color:var(--text2);">' + (t.subject || '') + '</span>' +
        '</div>';
    }).join('');
  }
  var doneT = todayT.filter(function(t) { return t.completed; }).length;
  document.getElementById('todayProgressFill').style.width =
    (todayT.length ? Math.round(doneT / todayT.length * 100) : 0) + '%';
  document.getElementById('todayProgressLabel').textContent = doneT + ' / ' + todayT.length;
}

function renderWeeklyChart() {
  var ctx = document.getElementById('weeklyChart');
  if (!ctx) return;
  if (chartInstances.weekly) chartInstances.weekly.destroy();
  var tc = settings.dark ? '#8b8fa8' : '#5a5e75';
  var gc = settings.dark ? '#2a2d3e' : '#d4d5e0';
  chartInstances.weekly = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
      datasets: [{ label:'Study Hours', data: weeklyHours,
        backgroundColor: 'rgba(124,106,247,0.7)', borderRadius: 8, borderSkipped: false }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks:{color:tc}, grid:{color:gc} },
        y: { ticks:{color:tc}, grid:{color:gc}, beginAtZero:true }
      }
    }
  });
}

// ============================================================
//  TASKS
// ============================================================
function openAddTask() {
  editingTaskId = null;
  document.getElementById('modalTitle').textContent = 'Add Task';
  clearForm(); openModal();
}

function openEditTask(id) {
  editingTaskId = id;
  var t = tasks.find(function(x) { return x.id === id; });
  if (!t) return;
  document.getElementById('modalTitle').textContent = 'Edit Task';
  document.getElementById('taskTitle').value    = t.title;
  document.getElementById('taskSubject').value  = t.subject  || '';
  document.getElementById('taskPriority').value = t.priority || 'medium';
  document.getElementById('taskDeadline').value = t.deadline || '';
  document.getElementById('taskHours').value    = t.hours    || 1;
  openModal();
}

function clearForm() {
  document.getElementById('taskTitle').value    = '';
  document.getElementById('taskSubject').value  = '';
  document.getElementById('taskPriority').value = 'medium';
  document.getElementById('taskDeadline').value = '';
  document.getElementById('taskHours').value    = 1;
}

function openModal()  { document.getElementById('taskModal').classList.add('open'); }
function closeModal() { document.getElementById('taskModal').classList.remove('open'); }

function saveTask() {
  var title = document.getElementById('taskTitle').value.trim();
  if (!title) { document.getElementById('taskTitle').style.borderColor = 'var(--danger)'; return; }
  document.getElementById('taskTitle').style.borderColor = '';
  var data = {
    title:     title,
    subject:   document.getElementById('taskSubject').value.trim(),
    priority:  document.getElementById('taskPriority').value,
    deadline:  document.getElementById('taskDeadline').value,
    hours:     parseFloat(document.getElementById('taskHours').value) || 1,
    completed: false
  };
  if (editingTaskId) {
    var idx = tasks.findIndex(function(t) { return t.id === editingTaskId; });
    if (idx > -1) tasks[idx] = Object.assign({}, tasks[idx], data);
  } else {
    data.id        = 'task_' + Date.now();
    data.createdAt = new Date().toISOString();
    tasks.unshift(data);
  }
  saveTasks(); closeModal(); renderAll();
}

function toggleTask(id) {
  var t = tasks.find(function(x) { return x.id === id; });
  if (!t) return;
  t.completed = !t.completed;
  var dow = new Date().getDay(), idx = dow === 0 ? 6 : dow - 1;
  if (t.completed) {
    if (t.subject) subjectHours[t.subject] = (subjectHours[t.subject] || 0) + (t.hours || 1);
    weeklyHours[idx] = +(weeklyHours[idx] + (t.hours || 1)).toFixed(1);
  } else {
    if (t.subject) subjectHours[t.subject] = Math.max(0, (subjectHours[t.subject] || 0) - (t.hours || 1));
    weeklyHours[idx] = Math.max(0, +(weeklyHours[idx] - (t.hours || 1)).toFixed(1));
  }
  saveSubHours(); saveWeekly(); saveTasks(); renderAll();
}

function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  tasks = tasks.filter(function(t) { return t.id !== id; });
  saveTasks(); renderAll();
}

function renderTasks() {
  var search = ((document.getElementById('searchInput') || {}).value || '').toLowerCase();
  var pf     = ((document.getElementById('filterPriority') || {}).value || '');
  var sf     = ((document.getElementById('filterStatus')   || {}).value || '');
  var subf   = ((document.getElementById('filterSubject')  || {}).value || '');

  var filtered = tasks.filter(function(t) {
    if (search && !t.title.toLowerCase().includes(search) &&
        !(t.subject || '').toLowerCase().includes(search)) return false;
    if (pf && t.priority !== pf)           return false;
    if (sf === 'completed' && !t.completed) return false;
    if (sf === 'pending'   &&  t.completed) return false;
    if (subf && t.subject !== subf)        return false;
    return true;
  });

  var list = document.getElementById('tasksList');
  if (!list) return;
  if (!filtered.length) {
    list.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div>' +
      '<div class="empty-text">No tasks found. Add your first study task!</div></div>';
    return;
  }
  list.innerHTML = filtered.map(function(t, i) {
    return '<div class="task-card ' + (t.completed ? 'completed' : '') +
      '" draggable="true" data-id="' + t.id + '" data-idx="' + i + '"' +
      ' ondragstart="dragStart(event,' + i + ')" ondragover="dragOver(event)"' +
      ' ondrop="dragDrop(event,' + i + ')" ondragleave="dragLeave(event)">' +
      '<div class="task-checkbox ' + (t.completed ? 'checked' : '') +
        '" onclick="toggleTask(\'' + t.id + '\')">' + (t.completed ? '✓' : '') + '</div>' +
      '<div class="task-body"><div class="task-title">' + t.title + '</div>' +
        '<div class="task-meta">' +
          (t.subject  ? '<span class="tag tag-subject">'  + t.subject  + '</span>' : '') +
          '<span class="tag tag-' + (t.priority||'medium') + '">' + (t.priority||'medium').toUpperCase() + '</span>' +
          (t.deadline ? '<span class="tag tag-deadline">📅 ' + t.deadline + '</span>' : '') +
          (t.hours    ? '<span style="font-size:11px;color:var(--text3);">⏱ ' + t.hours + 'h</span>' : '') +
        '</div></div>' +
      '<div class="task-actions">' +
        '<button class="icon-btn" onclick="openEditTask(\'' + t.id + '\')">✏️</button>' +
        '<button class="icon-btn" onclick="deleteTask(\'' + t.id + '\')">🗑️</button>' +
      '</div></div>';
  }).join('');
}

function updateSubjectFilter() {
  var sel = document.getElementById('filterSubject');
  if (!sel) return;
  var seen = {}, subjects = [];
  tasks.forEach(function(t) { if (t.subject && !seen[t.subject]) { seen[t.subject]=1; subjects.push(t.subject); } });
  var cur = sel.value;
  sel.innerHTML = '<option value="">All Subjects</option>' +
    subjects.map(function(s) {
      return '<option value="' + s + '"' + (s === cur ? ' selected' : '') + '>' + s + '</option>';
    }).join('');
}

function dragStart(e, i) { dragSrcIndex = i; e.currentTarget.classList.add('dragging'); }
function dragOver(e)      { e.preventDefault(); e.currentTarget.classList.add('drag-over'); }
function dragLeave(e)     { e.currentTarget.classList.remove('drag-over'); }
function dragDrop(e, targetIdx) {
  e.currentTarget.classList.remove('drag-over');
  if (dragSrcIndex === null || dragSrcIndex === targetIdx) return;
  var moved = tasks.splice(dragSrcIndex, 1)[0];
  tasks.splice(targetIdx, 0, moved);
  dragSrcIndex = null;
  saveTasks(); renderTasks();
}

// ============================================================
//  STUDY PLANNER
// ============================================================
function initBranchGrid() {
  var grid = document.getElementById('branchGrid');
  grid.innerHTML = BRANCHES.map(function(b) {
    return '<div class="branch-card ' + (selectedBranch === b.id ? 'selected' : '') +
      '" onclick="selectBranch(\'' + b.id + '\')">' +
      '<div class="branch-icon">' + b.icon + '</div>' +
      '<div class="branch-name">' + b.name + '</div>' +
      '<div class="branch-short">' + b.short + '</div></div>';
  }).join('');
  if (selectedBranch) document.getElementById('plannerSetup').style.display = 'block';
}

function selectBranch(id) {
  selectedBranch = id;
  localStorage.setItem(uk('branch'), id);
  var shortName = BRANCHES.find(function(b) { return b.id === id; }).short;
  document.querySelectorAll('.branch-card').forEach(function(c) {
    c.classList.toggle('selected', c.querySelector('.branch-short').textContent === shortName);
  });
  document.getElementById('plannerSetup').style.display = 'block';
}

function updateHoursVal(v) { document.getElementById('hoursVal').textContent = v + ' hrs'; }

function generateTimetable() {
  if (!selectedBranch) return;
  var branch    = BRANCHES.find(function(b) { return b.id === selectedBranch; });
  var hours     = parseInt(document.getElementById('hoursRange').value, 10) || 4;
  var subjects  = branch.subjects.slice().sort(function(a, b) { return b.diff - a.diff; });
  var totalDiff = subjects.reduce(function(s, x) { return s + x.diff; }, 0);
  var schedule  = subjects.map(function(s) {
    return Object.assign({}, s, { mins: Math.round((s.diff / totalDiff) * hours * 60) });
  });
  document.getElementById('branchSelectSection').style.display = 'none';
  document.getElementById('timetableSection').style.display    = 'block';
  document.getElementById('ttBranchTitle').textContent = branch.icon + ' ' + branch.name;
  document.getElementById('ttSubtitle').textContent   =
    'AI-generated schedule • ' + hours + ' hours/day • ' + schedule.length + ' subjects';
  var dc = { 9:'#f76a6a', 8:'#f7c46a', 7:'#7c6af7', 6:'#4fd1a5' };
  document.getElementById('timetableBody').innerHTML = schedule.map(function(s) {
    var h = Math.floor(s.mins/60), m = s.mins%60;
    return '<tr><td style="font-weight:500">' + s.name + '</td><td>' +
      (h > 0 ? h + 'h ' : '') + m + 'm</td><td>' +
      '<span class="diff-dot" style="background:' + (dc[s.diff]||'#4fd1a5') + '"></span>' +
      (s.diff>=9?'Hard':s.diff>=7?'Medium':'Easy') +
      '</td><td>' + Math.round(s.mins/60*7*10)/10 + ' hrs</td></tr>';
  }).join('');
  document.getElementById('subjectTags').innerHTML = subjects.map(function(s) {
    return '<span class="tag tag-subject" style="padding:7px 14px;font-size:12px;">' + s.name + '</span>';
  }).join('');
}

function resetPlanner() {
  document.getElementById('branchSelectSection').style.display = 'block';
  document.getElementById('timetableSection').style.display    = 'none';
}

// ============================================================
//  POMODORO
// ============================================================
var POMO_DURATIONS = { focus:25*60, short:5*60, long:15*60 };
var CIRCUMFERENCE  = 2 * Math.PI * 108;

function initPomodoro() {
  pomoDuration = POMO_DURATIONS[pomoMode];
  pomoElapsed  = 0;
  updateTimerDisplay();
  updateSessionDots();
  updatePomoStats();
}

function setPomodoroMode(mode, btn) {
  pomoMode = mode; pomoDuration = POMO_DURATIONS[mode];
  pomoElapsed = 0; pomoRunning = false; clearInterval(pomoInterval);
  document.getElementById('startBtn').style.display = '';
  document.getElementById('pauseBtn').style.display = 'none';
  document.getElementById('timerLabel').textContent =
    { focus:'Focus Session', short:'Short Break', long:'Long Break' }[mode];
  document.getElementById('timerCircle').style.stroke =
    { focus:'var(--accent)', short:'var(--success)', long:'var(--accent3)' }[mode];
  document.querySelectorAll('.pomo-tab').forEach(function(t) { t.classList.remove('active'); });
  btn.classList.add('active');
  updateTimerDisplay();
}

function startTimer() {
  pomoRunning = true;
  document.getElementById('startBtn').style.display = 'none';
  document.getElementById('pauseBtn').style.display = '';
  pomoInterval = setInterval(function() {
    pomoElapsed++;
    updateTimerDisplay();
    if (pomoElapsed >= pomoDuration) {
      clearInterval(pomoInterval); pomoRunning = false; handleTimerEnd();
    }
  }, 1000);
}

function pauseTimer() {
  pomoRunning = false; clearInterval(pomoInterval);
  document.getElementById('startBtn').style.display = '';
  document.getElementById('pauseBtn').style.display = 'none';
}

function resetTimer() { pauseTimer(); pomoElapsed = 0; updateTimerDisplay(); }

function handleTimerEnd() {
  document.getElementById('startBtn').style.display = '';
  document.getElementById('pauseBtn').style.display = 'none';
  if (pomoMode === 'focus') {
    pomoSessionsDone++; pomoMinsFocused += 25;
    localStorage.setItem(uk('pomo_sessions'), pomoSessionsDone);
    localStorage.setItem(uk('pomo_minsf'),    pomoMinsFocused);
    var dow = new Date().getDay(), idx = dow===0?6:dow-1;
    weeklyHours[idx] = +(weeklyHours[idx] + 0.4167).toFixed(2);
    saveWeekly();
  } else {
    pomoBreaksTaken++;
    localStorage.setItem(uk('pomo_breaks'), pomoBreaksTaken);
  }
  updateSessionDots(); updatePomoStats();
  if (Notification && Notification.permission === 'granted') {
    new Notification('StudyOS Timer', {
      body: pomoMode==='focus' ? '🎯 Session complete! Take a break.' : '☕ Break over! Time to focus.'
    });
  } else if (Notification && Notification.permission !== 'denied') {
    Notification.requestPermission();
  }
  pomoElapsed = 0; updateTimerDisplay();
}

function updateTimerDisplay() {
  var r = pomoDuration - pomoElapsed;
  document.getElementById('timerDisplay').textContent =
    String(Math.floor(r/60)).padStart(2,'0') + ':' + String(r%60).padStart(2,'0');
  document.getElementById('timerCircle').style.strokeDashoffset =
    CIRCUMFERENCE * (1 - pomoElapsed / pomoDuration);
}

function updateSessionDots() {
  var html = '<span style="font-size:12px;color:var(--text2);margin-right:4px;">Cycle:</span>';
  for (var i=0; i<4; i++)
    html += '<div class="session-dot ' + (i < (pomoSessionsDone%4) ? 'done':'') + '"></div>';
  document.getElementById('sessionDots').innerHTML = html;
}

function updatePomoStats() {
  document.getElementById('pomoDone').textContent   = pomoSessionsDone;
  document.getElementById('pomoMins').textContent   = pomoMinsFocused;
  document.getElementById('pomoBreaks').textContent = pomoBreaksTaken;
}

// ============================================================
//  STREAK
// ============================================================
function getCurrentStreak() {
  var streak=0, today=new Date();
  for (var i=0; i<365; i++) {
    var d=new Date(today); d.setDate(d.getDate()-i);
    var key=d.toISOString().split('T')[0];
    if (streakData[key]) streak++;
    else if (i>0) break;
  }
  return streak;
}

function getLongestStreak() {
  var keys=Object.keys(streakData).filter(function(k){return streakData[k];}).sort();
  var max=0,cur=0,prev=null;
  keys.forEach(function(k) {
    cur = prev && (new Date(k)-new Date(prev))/86400000===1 ? cur+1 : 1;
    max=Math.max(max,cur); prev=k;
  });
  return max;
}

function markTodayStudied() {
  var today=new Date().toISOString().split('T')[0];
  streakData[today]=true; saveStreak(); initStreakCalendar(); renderAll();
  var btn=event.target; btn.textContent='✓ Marked!'; btn.style.background='var(--success)';
  setTimeout(function(){btn.textContent='✓ Mark Today as Studied';btn.style.background='';},2000);
}

function initStreakCalendar() {
  var cal=document.getElementById('streakCalendar'); if(!cal) return;
  var today=new Date(), ts=today.toISOString().split('T')[0], html='';
  for (var i=29; i>=0; i--) {
    var d=new Date(today); d.setDate(d.getDate()-i);
    var k=d.toISOString().split('T')[0];
    html+='<div class="streak-day '+(streakData[k]?'studied':'')+' '+(k===ts?'today':'')+
          '" title="'+k+'">'+d.getDate()+'</div>';
  }
  cal.innerHTML=html;
  var cur=getCurrentStreak(), lng=getLongestStreak();
  var ce=document.getElementById('curStreak'), le=document.getElementById('longestStreak');
  var ss=document.getElementById('st-streak'), sb=document.getElementById('streakBadge');
  if(ce)ce.textContent=cur; if(le)le.textContent=lng;
  if(ss)ss.textContent=cur; if(sb)sb.textContent=cur;
}

// ============================================================
//  ANALYTICS
// ============================================================
function renderAnalytics() {
  var total  = tasks.length;
  var done   = tasks.filter(function(t){return t.completed;}).length;
  var pending = total-done;
  var pct    = total ? Math.round(done/total*100) : 0;
  var totalH = Object.values(subjectHours).reduce(function(a,b){return a+(b||0);},0);
  var ents   = Object.entries(subjectHours);
  var most   = ents.slice().sort(function(a,b){return b[1]-a[1];})[0];
  var least  = ents.filter(function(e){return e[1]>0;}).sort(function(a,b){return a[1]-b[1];})[0];
  var prod   = Math.min(100,Math.round((pct*0.5)+(getCurrentStreak()*5)+(pomoSessionsDone*2)));

  var statsEl=document.getElementById('analyticsStats');
  if (statsEl) {
    statsEl.innerHTML =
      '<div class="analytics-stat"><div class="analytics-stat-val" style="color:var(--accent)">'+(Math.round(totalH*10)/10)+'</div><div class="analytics-stat-label">Total Hours</div></div>'+
      '<div class="analytics-stat"><div class="analytics-stat-val" style="color:var(--success)">'+(most?most[0]:'—')+'</div><div class="analytics-stat-label">Most Studied</div></div>'+
      '<div class="analytics-stat"><div class="analytics-stat-val" style="color:var(--warning)">'+(least?least[0]:'—')+'</div><div class="analytics-stat-label">Weak Subject</div></div>'+
      '<div class="analytics-stat"><div class="analytics-stat-val" style="color:var(--accent2)">'+pct+'%</div><div class="analytics-stat-label">Completion Rate</div></div>'+
      '<div class="analytics-stat"><div class="analytics-stat-val" style="color:var(--accent3)">'+prod+'</div><div class="analytics-stat-label">Productivity Score</div></div>';
  }

  var tc=settings.dark?'#8b8fa8':'#5a5e75', gc=settings.dark?'#2a2d3e':'#d4d5e0';
  var ac=['rgba(124,106,247,0.8)','rgba(79,209,165,0.8)','rgba(247,129,106,0.8)',
          'rgba(246,194,106,0.8)','rgba(79,209,197,0.8)','rgba(247,106,106,0.8)'];

  var barCtx=document.getElementById('barChart');
  if (barCtx) {
    if (chartInstances.bar) chartInstances.bar.destroy();
    var subs=Object.keys(subjectHours).filter(function(k){return subjectHours[k]>0;});
    chartInstances.bar=new Chart(barCtx,{type:'bar',data:{
      labels:subs.length?subs:['No data'],
      datasets:[{label:'Hours',data:subs.length?subs.map(function(s){return subjectHours[s];}):[ 0],
        backgroundColor:ac,borderRadius:8,borderSkipped:false}]},
      options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},
        scales:{x:{ticks:{color:tc},grid:{color:gc}},y:{ticks:{color:tc},grid:{color:gc},beginAtZero:true}}}});
  }

  var pieCtx=document.getElementById('pieChart');
  if (pieCtx) {
    if (chartInstances.pie) chartInstances.pie.destroy();
    chartInstances.pie=new Chart(pieCtx,{type:'doughnut',data:{
      labels:['Completed','Pending'],
      datasets:[{data:[done||0,pending||1],
        backgroundColor:['rgba(79,209,165,0.85)','rgba(247,106,106,0.5)'],
        borderColor:settings.dark?'#1e2030':'#ffffff',borderWidth:3}]},
      options:{responsive:true,maintainAspectRatio:false,
        plugins:{legend:{position:'bottom',labels:{color:tc,padding:14}}},cutout:'65%'}});
  }

  var lineCtx=document.getElementById('lineChart');
  if (lineCtx) {
    if (chartInstances.line) chartInstances.line.destroy();
    chartInstances.line=new Chart(lineCtx,{type:'line',data:{
      labels:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
      datasets:[{label:'Study Hours',data:weeklyHours,
        borderColor:'rgba(124,106,247,0.9)',backgroundColor:'rgba(124,106,247,0.1)',
        tension:0.4,fill:true,pointBackgroundColor:'rgba(124,106,247,1)',pointRadius:5}]},
      options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},
        scales:{x:{ticks:{color:tc},grid:{color:gc}},y:{ticks:{color:tc},grid:{color:gc},beginAtZero:true}}}});
  }

  initStreakCalendar();
}

// ============================================================
//  PROFILE DROPDOWN
// ============================================================
function toggleProfile(e) {
  e.stopPropagation();
  var dropdown = document.getElementById('profileDropdown');
  var avatar   = document.getElementById('avatarEl');
  var isOpen   = dropdown.classList.contains('open');
  if (isOpen) {
    closeProfile();
  } else {
    openProfile();
  }
}

function openProfile() {
  // Fill live data before showing
  var done   = tasks.filter(function(t) { return t.completed; }).length;
  var total  = tasks.length;
  var hours  = Object.values(subjectHours).reduce(function(a,b){return a+(b||0);},0);
  var streak = getCurrentStreak();

  // Header
  document.getElementById('pdName').textContent  = settings.name  || CURRENT_USER.name || 'Student';
  document.getElementById('pdEmail').textContent = CURRENT_USER.email || '';
  document.getElementById('pdAvatar').textContent = (settings.name || CURRENT_USER.name || 'S')[0].toUpperCase();

  // Stats
  document.getElementById('pdTasks').textContent  = done + '/' + total;
  document.getElementById('pdStreak').textContent = streak + '🔥';
  document.getElementById('pdHours').textContent  = Math.round(hours * 10) / 10;

  document.getElementById('profileDropdown').classList.add('open');
  document.getElementById('avatarEl').classList.add('active');

  // Close when clicking outside
  setTimeout(function() {
    document.addEventListener('click', closeProfileOutside);
  }, 0);
}

function closeProfile() {
  document.getElementById('profileDropdown').classList.remove('open');
  document.getElementById('avatarEl').classList.remove('active');
  document.removeEventListener('click', closeProfileOutside);
}

function closeProfileOutside(e) {
  var wrap = document.getElementById('avatarWrap');
  if (!wrap.contains(e.target)) {
    closeProfile();
  }
}
