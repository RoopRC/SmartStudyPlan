# 📖 StudyOS — Smart Study Planner

> A full-featured, multi-user study management web application built with pure **HTML5**, **CSS3**, and **Vanilla JavaScript** — no frameworks, no backend, no installation required.

---

## 🚀 Live Demo

Open `login.html` in any modern browser.
**Demo credentials:** `demo` / `demo123`

---

## 📁 Project Structure

```
studyos/
├── login.html      → Authentication page (Sign In / Sign Up / Guest)
├── index.html      → Main dashboard (all 6 app pages)
├── style.css       → All styles, themes, animations, responsive layout
└── script.js       → All application logic (59 functions)
```

> ⚠️ All 4 files **must be in the same folder** to work correctly.

---

## ✨ Features

### 🔐 Authentication System
- **Sign Up** — Register with name, email, and password
- **Sign In** — Login with email/username and password
- **Guest Login** — One-click access without registration
- **Password strength meter** — Visual indicator during signup
- **Show/hide password** toggle
- **Demo account** — `demo` / `demo123` pre-loaded
- **Auto-redirect** — Already logged-in users skip the login page
- **Session persistence** — Stay logged in across page refreshes

### 👤 Per-User Data Isolation
Every student's data is **completely private and separate**:
- Each registered user gets a unique **UUID** at signup
- All data stored as `sos|<userId>|<key>` in localStorage
- Two students using the same device **never share** tasks, streaks, or settings
- Guest users each get a **fresh UUID** — no shared data between guests
- Clearing data only affects **your own** account

### 🏠 Dashboard
- **5 stat cards** — Total Tasks, Completed, Pending, Study Hours, Day Streak
- **Motivational quote** — Random quote on every load
- **Study progress bars** — Overall completion + Today's goal
- **Today's tasks panel** — Tasks due today with priority color dots
- **Weekly study bar chart** — Hours studied per day (powered by Chart.js)

### 📅 AI Study Planner
- **5 engineering branches** — CSE, ECE, Mechanical, Civil, Electrical
- **Branch selection** — Saves your choice across sessions
- **AI timetable generator** — Distributes study time proportionally by subject difficulty
- **Daily hours slider** — Set 1–12 hours per day
- **Smart scheduling** — Harder subjects automatically get more time
- **Difficulty indicators** — Hard / Medium / Easy with color-coded dots
- **Weekly hours calculator** — Shows projected hours per subject per week

**Supported Branches & Subjects:**

| Branch | Subjects |
|--------|----------|
| CSE | Data Structures, OS, Networks, DBMS, Software Eng., AI |
| ECE | Digital Electronics, Analog Circuits, Signals, Communication, Microprocessors, VLSI |
| Mechanical | Thermodynamics, Fluid Mechanics, Machine Design, Manufacturing, Eng. Mechanics |
| Civil | Structural Eng., Geotechnical, Transportation, Environmental, Concrete Technology |
| Electrical | Power Systems, Control Systems, Electrical Machines, Power Electronics, Network Analysis |

### ✅ Task Manager
- **Add / Edit / Delete** tasks
- **Mark complete / incomplete** with checkbox toggle
- **Priority levels** — High 🔴, Medium 🟡, Low 🟢
- **Subject tagging** — Assign any subject label
- **Deadline tracking** — Date picker with visual display
- **Estimated hours** — Track time per task
- **Drag and drop** — Reorder tasks by dragging
- **Search** — Real-time search by title or subject
- **Filters** — Filter by priority, status (pending/completed), or subject
- **Subject filter auto-populates** — Only shows subjects you've used
- **Study hours tracking** — Completing tasks adds hours to analytics

### ⏱️ Pomodoro Timer
- **3 modes** — Focus (25 min), Short Break (5 min), Long Break (15 min)
- **Animated SVG ring** — Visual countdown circle
- **Start / Pause / Reset** controls
- **Session cycle dots** — Track progress through 4-session cycles
- **Persistent stats** — Sessions done, minutes focused, breaks taken saved per user
- **Auto weekly chart update** — Focus sessions add to your study hours
- **Browser notifications** — Alert when session ends (requires permission)
- **Color-coded modes** — Purple for focus, green for short break, teal for long break

### 📊 Study Analytics
- **5 KPI cards** — Total Hours, Most Studied Subject, Weak Subject, Completion Rate, Productivity Score
- **Bar chart** — Study hours broken down per subject
- **Doughnut chart** — Completed vs Pending tasks ratio
- **Line chart** — Weekly study hours trend (Mon–Sun)
- **Productivity score** — Calculated from completion rate + streak + pomodoro sessions
- **30-day streak calendar** — Visual heatmap of study days
- **Current streak counter** + **Longest streak counter**
- **Mark Today as Studied** — One-click streak update
- All charts powered by **Chart.js**

### 🔥 Streak Tracker
- Tracks which days you studied
- **Current streak** — Consecutive days studied up to today
- **Longest streak** — Best streak ever achieved
- Streak resets if a day is missed
- Visual calendar with color-coded days (studied = purple, today = gold outline)

### ⚙️ Settings
- **Display name** — Editable, syncs across sidebar and avatar
- **Dark / Light mode toggle** — Smooth transition with preference saved per user
- **Export data** — Downloads your study data as a JSON file
- **Clear all data** — Deletes only your data (other users unaffected)

### 👤 Profile Dropdown
Click the **avatar letter** in the top-right corner to open:
- Your **name and email**
- **Quick stats** — Tasks done, current streak, study hours
- Links to **Settings** and **My Analytics**
- **Export My Data** button
- **Sign Out** button
- Closes automatically when clicking outside

### 🌙 Dark / Light Mode
- Default: **Dark mode**
- Smooth CSS variable transition
- Preference saved **per user** in localStorage
- Toggle from sidebar, Settings page, or profile dropdown

---

## 🛠️ Tech Stack

| Technology | Usage |
|------------|-------|
| HTML5 | Structure and semantic markup |
| CSS3 | Styling, CSS variables, Flexbox, Grid, animations |
| Vanilla JavaScript (ES6) | All logic — DOM, events, localStorage, drag & drop |
| Chart.js (CDN) | Bar, doughnut, and line charts |
| Google Fonts (CDN) | Syne (headings) + DM Sans (body) |
| localStorage API | All data persistence |
| Drag and Drop API | Task reordering |
| Notification API | Pomodoro timer alerts |

> No Node.js, no npm, no build tools, no frameworks — just open and run.

---

## 🚀 Getting Started

### 1. Download the files
Download all 4 files into one folder:
```
my-project/
├── login.html
├── index.html
├── style.css
└── script.js
```

### 2. Open in browser
Double-click **`login.html`** — or open it with any modern browser.

```bash
# Alternatively, run a local server (optional):
python3 -m http.server 8080
# Then visit: http://localhost:8080/login.html
```

### 3. Create an account or use demo
- **New user:** Click "Sign Up", fill in your details
- **Returning user:** Click "Sign In"
- **Quick test:** Use `demo` / `demo123`
- **Just exploring:** Click "Continue as Guest"

---

## 📱 Responsive Design

| Screen | Behaviour |
|--------|-----------|
| Desktop (>900px) | Full sidebar + content layout |
| Tablet (768–900px) | Stacked grid, sidebar still visible |
| Mobile (<768px) | Sidebar hidden, hamburger menu toggle |
| Small mobile (<480px) | Single column stats, stacked form rows |

---

## 🔒 Data & Privacy

- All data stored **locally in your browser** — nothing is sent to any server
- Each user's data is isolated under their unique user ID
- Data format: `sos|<userId>|<dataKey>` in localStorage
- You can export your data anytime from Settings
- Clearing data only removes **your own** entries

---

## 📂 Key localStorage Keys

| Key Pattern | Contents |
|-------------|----------|
| `so_session` | Active session (shared — identifies who is logged in) |
| `so_users` | Registered users list (shared — for login lookup) |
| `sos\|<uid>\|tasks` | Your task list |
| `sos\|<uid>\|streak` | Your streak calendar data |
| `sos\|<uid>\|settings` | Your theme and name preferences |
| `sos\|<uid>\|weekly` | Your weekly study hours array |
| `sos\|<uid>\|subhours` | Your hours per subject |
| `sos\|<uid>\|branch` | Your selected engineering branch |
| `sos\|<uid>\|pomo_sessions` | Your completed pomodoro sessions |

---

## 🗂️ JavaScript Functions Reference

### Auth & Session
| Function | Description |
|----------|-------------|
| `uk(key)` | Namespaces a key to the current user's UUID |
| `loadSession()` | Reads session from localStorage, sets CURRENT_USER |
| `loadUserData()` | Loads all per-user data after session is confirmed |
| `handleLogout()` | Clears session and redirects to login |

### Dashboard
| Function | Description |
|----------|-------------|
| `renderAll()` | Refreshes all stat cards, progress bars, task list |
| `showRandomQuote()` | Picks a random motivational quote |
| `renderTodayTasks()` | Shows tasks due today |
| `renderWeeklyChart()` | Draws the weekly bar chart |

### Task Manager
| Function | Description |
|----------|-------------|
| `openAddTask()` | Opens modal for new task |
| `openEditTask(id)` | Opens modal pre-filled for editing |
| `saveTask()` | Creates or updates a task |
| `toggleTask(id)` | Marks task complete/incomplete, updates hours |
| `deleteTask(id)` | Removes a task after confirmation |
| `renderTasks()` | Renders filtered/searched task list |
| `dragStart/Over/Leave/Drop` | Drag-and-drop reordering |

### Pomodoro Timer
| Function | Description |
|----------|-------------|
| `startTimer()` | Begins countdown interval |
| `pauseTimer()` | Pauses countdown |
| `resetTimer()` | Resets to full duration |
| `handleTimerEnd()` | Saves stats, triggers notification |
| `setPomodoroMode(mode)` | Switches between focus/short/long |
| `updateTimerDisplay()` | Updates SVG ring and time text |

### Analytics & Streak
| Function | Description |
|----------|-------------|
| `renderAnalytics()` | Renders all 3 charts and KPI cards |
| `getCurrentStreak()` | Calculates current consecutive streak |
| `getLongestStreak()` | Calculates all-time longest streak |
| `initStreakCalendar()` | Renders 30-day calendar heatmap |
| `markTodayStudied()` | Marks today as studied, updates streak |

### Profile Dropdown
| Function | Description |
|----------|-------------|
| `toggleProfile(e)` | Opens/closes the avatar dropdown |
| `openProfile()` | Populates and shows profile panel |
| `closeProfile()` | Hides profile panel |

---

## 🎨 Theme Variables

```css
/* Dark Mode (default) */
--bg: #0e0f14          /* Page background */
--bg2: #14151c         /* Sidebar / topbar */
--bg3: #1a1b25         /* Input fields / cards background */
--card: #1e2030        /* Panel cards */
--accent: #7c6af7      /* Primary purple */
--accent2: #f7816a     /* Orange accent */
--accent3: #4fd1c5     /* Teal accent */
--accent4: #f6c26a     /* Gold accent */
--success: #4fd1a5     /* Green */
--danger: #f76a6a      /* Red */
--warning: #f7c46a     /* Yellow */
```

---

## 🔮 Possible Future Enhancements

- [ ] Cloud sync with Firebase or Supabase
- [ ] Push notifications for task deadlines
- [ ] PDF export of timetable
- [ ] Collaborative study groups
- [ ] Subject-wise notes section
- [ ] Calendar view for tasks
- [ ] Custom Pomodoro durations
- [ ] Study goal setting per week
- [ ] Performance graphs over months

---

## 📜 License

This project is open source and free to use for personal and educational purposes.

---

## 👨‍💻 Built With

- 💻 **HTML5** — Semantic structure
- 🎨 **CSS3** — Variables, Grid, Flexbox, animations
- ⚡ **Vanilla JavaScript** — Zero dependencies
- 📊 **Chart.js** — Beautiful charts
- 🔤 **Google Fonts** — Syne + DM Sans typography

---
