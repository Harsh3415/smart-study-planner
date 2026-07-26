// Smart Study Planner - JavaScript Application
// Complete functionality for task management, Pomodoro timer, and progress tracking

class StudyPlanner {
    constructor() {
        // Initialize data structures
        this.tasks = [];
        this.subjects = [
            {id: 1, name: "Mathematics", color: "#3B82F6"},
            {id: 2, name: "Physics", color: "#EF4444"},
            {id: 3, name: "History", color: "#10B981"},
            {id: 4, name: "English", color: "#F59E0B"},
            {id: 5, name: "Computer Science", color: "#8B5CF6"}
        ];

        this.achievements = [
            {
                id: 1,
                title: "First Steps",
                description: "Complete your first study session",
                icon: "🎯",
                earned: true
            },
            {
                id: 2,
                title: "Study Warrior",
                description: "Complete 10 study sessions",
                icon: "⚔️",
                earned: false
            },
            {
                id: 3,
                title: "Consistency Champion",
                description: "Study for 7 consecutive days",
                icon: "👑",
                earned: false
            },
            {
                id: 4,
                title: "Time Master",
                description: "Complete 20 Pomodoro sessions",
                icon: "⏰",
                earned: false
            }
        ];

        this.studyStats = {
            totalStudyTime: 450,
            tasksCompleted: 12,
            currentStreak: 3,
            level: 2,
            xp: 280,
            xpToNextLevel: 320,
            pomodoroSessions: 8
        };

        this.currentSection = 'dashboard';
        this.pomodoro = null;

        // Initialize app
        this.init();
    }

    init() {
        console.log('🚀 StudyMaster initialized!');

        // Load data from localStorage
        this.loadFromStorage();

        // Set up event listeners
        this.setupEventListeners();

        // Initialize Pomodoro timer
        this.pomodoro = new PomodoroTimer(this);

        // Render initial content
        this.renderDashboard();
        this.renderTasks();
        this.renderSubjects();
        this.renderProgress();
        this.updateXPBar();

        // Show welcome notification
        this.showNotification('Welcome to StudyMaster! 🎉', 'success');
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const section = e.currentTarget.dataset.section;
                this.switchSection(section);
            });
        });

        // Task management
        document.getElementById('add-task-btn').addEventListener('click', () => {
            this.openTaskModal();
        });

        document.getElementById('task-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        document.getElementById('close-task-modal').addEventListener('click', () => {
            this.closeTaskModal();
        });

        document.getElementById('cancel-task').addEventListener('click', () => {
            this.closeTaskModal();
        });

        // Subject management
        document.getElementById('add-subject-btn').addEventListener('click', () => {
            this.openSubjectModal();
        });

        document.getElementById('subject-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addSubject();
        });

        document.getElementById('close-subject-modal').addEventListener('click', () => {
            this.closeSubjectModal();
        });

        document.getElementById('cancel-subject').addEventListener('click', () => {
            this.closeSubjectModal();
        });

        // Task filters
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.target.dataset.filter;
                this.filterTasks(filter);

                // Update active filter button
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
            });
        });

        // Notification close
        document.getElementById('notification-close').addEventListener('click', () => {
            document.getElementById('notification').classList.remove('show');
        });

        // Calendar navigation
        document.getElementById('prev-month').addEventListener('click', () => {
            this.navigateCalendar(-1);
        });

        document.getElementById('next-month').addEventListener('click', () => {
            this.navigateCalendar(1);
        });

        // Close modals when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('show');
            }
        });
    }

    // Navigation
    switchSection(sectionName) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

        // Update content
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(`${sectionName}-section`).classList.add('active');

        this.currentSection = sectionName;

        // Render section-specific content
        if (sectionName === 'calendar') {
            this.renderCalendar();
        }
    }

    // Task Management
    addTask() {
        const form = document.getElementById('task-form');
        const formData = new FormData(form);

        const task = {
            id: Date.now(),
            title: formData.get('title'),
            subject: formData.get('subject'),
            priority: formData.get('priority'),
            dueDate: formData.get('dueDate'),
            estimatedTime: parseInt(formData.get('estimatedTime')),
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveToStorage();
        this.renderTasks();
        this.renderDashboard();
        this.closeTaskModal();

        this.showNotification('Task added successfully! 📝', 'success');

        // Award XP for adding task
        this.awardXP(5);
    }

    completeTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task && !task.completed) {
            task.completed = true;
            task.completedAt = new Date().toISOString();

            this.saveToStorage();
            this.renderTasks();
            this.renderDashboard();

            // Award XP and show celebration
            this.awardXP(10);
            this.showNotification(`Great job! Task completed! 🎉`, 'success');
            this.checkAchievements();

            // Add celebration animation
            this.celebrateTaskCompletion(taskId);
        }
    }

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveToStorage();
        this.renderTasks();
        this.renderDashboard();
        this.showNotification('Task deleted', 'warning');
    }

    filterTasks(filter) {
        const taskItems = document.querySelectorAll('.task-item');
        const today = new Date();

        taskItems.forEach(item => {
            const taskId = parseInt(item.dataset.taskId);
            const task = this.tasks.find(t => t.id === taskId);

            let show = false;

            switch(filter) {
                case 'all':
                    show = true;
                    break;
                case 'pending':
                    show = !task.completed;
                    break;
                case 'completed':
                    show = task.completed;
                    break;
                case 'overdue':
                    show = !task.completed && new Date(task.dueDate) < today;
                    break;
            }

            item.style.display = show ? 'block' : 'none';
        });
    }

    // Subject Management
    addSubject() {
        const form = document.getElementById('subject-form');
        const formData = new FormData(form);

        const subject = {
            id: Date.now(),
            name: formData.get('name'),
            color: formData.get('color')
        };

        this.subjects.push(subject);
        this.saveToStorage();
        this.renderSubjects();
        this.updateTaskSubjectOptions();
        this.closeSubjectModal();

        this.showNotification('Subject added successfully! 📚', 'success');
    }

    // Rendering Methods
    renderDashboard() {
        // Update stats
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(t => t.completed).length;
        const todayTasks = this.getTodayTasks();

        document.getElementById('total-tasks').textContent = totalTasks;
        document.getElementById('completed-tasks').textContent = completedTasks;
        document.getElementById('study-streak').textContent = this.studyStats.currentStreak;
        document.getElementById('study-time').textContent = `${(this.studyStats.totalStudyTime / 60).toFixed(1)}h`;

        // Render today's tasks
        this.renderTodayTasks(todayTasks);

        // Render achievements
        this.renderAchievements();
    }

    renderTasks() {
        const container = document.getElementById('tasks-list');
        container.innerHTML = '';

        if (this.tasks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>No tasks yet. Add your first task to get started! 📝</p>
                </div>
            `;
            return;
        }

        // Sort tasks by due date and priority
        const sortedTasks = [...this.tasks].sort((a, b) => {
            if (a.completed !== b.completed) return a.completed - b.completed;
            if (a.priority !== b.priority) {
                const priorityOrder = {'High': 0, 'Medium': 1, 'Low': 2};
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            }
            return new Date(a.dueDate) - new Date(b.dueDate);
        });

        sortedTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            container.appendChild(taskElement);
        });

        this.updateTaskSubjectOptions();
    }

    createTaskElement(task) {
        const div = document.createElement('div');
        div.className = `task-item ${task.completed ? 'completed' : ''} ${task.priority.toLowerCase()}-priority`;
        div.dataset.taskId = task.id;

        const subject = this.subjects.find(s => s.name === task.subject);
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        const isOverdue = !task.completed && dueDate < today;

        div.innerHTML = `
            <div class="task-header">
                <div class="task-title">${task.title}</div>
                <div class="task-actions">
                    ${!task.completed ? `<button class="btn btn-small btn-success" onclick="app.completeTask(${task.id})">✓</button>` : ''}
                    <button class="btn btn-small btn-danger" onclick="app.deleteTask(${task.id})">🗑️</button>
                </div>
            </div>
            <div class="task-meta">
                <span class="task-subject" style="background-color: ${subject ? subject.color : '#6B7280'}20; color: ${subject ? subject.color : '#6B7280'}">${task.subject}</span>
                <span class="task-priority priority-${task.priority.toLowerCase()}">${task.priority}</span>
                <span class="task-due-date ${isOverdue ? 'overdue' : ''}">${this.formatDate(dueDate)}</span>
                <span class="task-time">~${task.estimatedTime}min</span>
            </div>
        `;

        return div;
    }

    renderTodayTasks(tasks) {
        const container = document.getElementById('today-tasks-list');
        container.innerHTML = '';

        if (tasks.length === 0) {
            container.innerHTML = '<p>No tasks for today. Great job! 🎉</p>';
            return;
        }

        tasks.slice(0, 3).forEach(task => {
            const div = document.createElement('div');
            div.className = `task-item-mini ${task.completed ? 'completed' : ''}`;
            div.innerHTML = `
                <div>${task.title}</div>
                <div class="task-subject" style="color: ${this.subjects.find(s => s.name === task.subject)?.color || '#6B7280'}">${task.subject}</div>
            `;
            container.appendChild(div);
        });
    }

    renderSubjects() {
        const container = document.getElementById('subjects-grid');
        container.innerHTML = '';

        this.subjects.forEach(subject => {
            const subjectTasks = this.tasks.filter(t => t.subject === subject.name);
            const completedTasks = subjectTasks.filter(t => t.completed).length;

            const div = document.createElement('div');
            div.className = 'subject-card';
            div.style.borderTopColor = subject.color;
            div.innerHTML = `
                <div class="subject-header">
                    <div class="subject-name">${subject.name}</div>
                    <button class="btn btn-small btn-danger" onclick="app.deleteSubject(${subject.id})">🗑️</button>
                </div>
                <div class="subject-stats">
                    <div class="subject-stat">
                        <span class="subject-stat-value">${subjectTasks.length}</span>
                        <span class="subject-stat-label">Total Tasks</span>
                    </div>
                    <div class="subject-stat">
                        <span class="subject-stat-value">${completedTasks}</span>
                        <span class="subject-stat-label">Completed</span>
                    </div>
                    <div class="subject-stat">
                        <span class="subject-stat-value">${subjectTasks.length > 0 ? Math.round((completedTasks / subjectTasks.length) * 100) : 0}%</span>
                        <span class="subject-stat-label">Progress</span>
                    </div>
                </div>
            `;
            container.appendChild(div);
        });
    }

    renderAchievements() {
        const container = document.getElementById('achievements-grid');
        container.innerHTML = '';

        this.achievements.slice(0, 4).forEach(achievement => {
            const div = document.createElement('div');
            div.className = `achievement-badge ${achievement.earned ? 'earned' : ''}`;
            div.innerHTML = `
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-title">${achievement.title}</div>
            `;
            container.appendChild(div);
        });
    }

    renderProgress() {
        // Render all achievements
        const container = document.getElementById('all-achievements');
        container.innerHTML = '';

        this.achievements.forEach(achievement => {
            const div = document.createElement('div');
            div.className = `achievement-badge ${achievement.earned ? 'earned' : ''}`;
            div.innerHTML = `
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-title">${achievement.title}</div>
                <div class="achievement-description">${achievement.description}</div>
            `;
            container.appendChild(div);
        });

        // Render chart
        this.renderStudyChart();
    }

    renderStudyChart() {
        const ctx = document.getElementById('study-chart').getContext('2d');

        // Sample data for the week
        const data = {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Study Time (hours)',
                data: [2.5, 1.8, 3.2, 2.1, 4.0, 1.5, 2.8],
                borderColor: 'rgb(79, 70, 229)',
                backgroundColor: 'rgba(79, 70, 229, 0.1)',
                fill: true,
                tension: 0.4
            }]
        };

        new Chart(ctx, {
            type: 'line',
            data: data,
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Hours'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    renderCalendar() {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();

        this.currentDate = new Date(year, month, 1);
        this.updateCalendarDisplay();
    }

    updateCalendarDisplay() {
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'];

        document.getElementById('current-month').textContent = 
            `${monthNames[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;

        const container = document.getElementById('calendar-grid');
        container.innerHTML = '';

        // Add day headers
        const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayHeaders.forEach(day => {
            const header = document.createElement('div');
            header.className = 'calendar-header';
            header.textContent = day;
            header.style.fontWeight = '600';
            header.style.textAlign = 'center';
            header.style.padding = '10px';
            header.style.background = '#F3F4F6';
            container.appendChild(header);
        });

        // Get first day of month and number of days
        const firstDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
        const lastDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
        const today = new Date();

        // Add empty cells for days before month starts
        for (let i = 0; i < firstDay.getDay(); i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day other-month';
            container.appendChild(emptyDay);
        }

        // Add days of the month
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            dayElement.textContent = day;

            const currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), day);

            // Highlight today
            if (currentDate.toDateString() === today.toDateString()) {
                dayElement.classList.add('today');
            }

            // Add event indicators (simplified)
            const dayTasks = this.tasks.filter(task => {
                const taskDate = new Date(task.dueDate);
                return taskDate.toDateString() === currentDate.toDateString();
            });

            if (dayTasks.length > 0) {
                dayElement.classList.add('has-events');
            }

            container.appendChild(dayElement);
        }
    }

    navigateCalendar(direction) {
        this.currentDate.setMonth(this.currentDate.getMonth() + direction);
        this.updateCalendarDisplay();
    }

    // Modal Management
    openTaskModal() {
        document.getElementById('task-modal').classList.add('show');
        this.updateTaskSubjectOptions();

        // Set default due date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        document.getElementById('task-due-date').value = tomorrow.toISOString().split('T')[0];
    }

    closeTaskModal() {
        document.getElementById('task-modal').classList.remove('show');
        document.getElementById('task-form').reset();
    }

    openSubjectModal() {
        document.getElementById('subject-modal').classList.add('show');
    }

    closeSubjectModal() {
        document.getElementById('subject-modal').classList.remove('show');
        document.getElementById('subject-form').reset();
    }

    updateTaskSubjectOptions() {
        const select = document.getElementById('task-subject');
        select.innerHTML = '<option value="">Select Subject</option>';

        this.subjects.forEach(subject => {
            const option = document.createElement('option');
            option.value = subject.name;
            option.textContent = subject.name;
            select.appendChild(option);
        });
    }

    // Utility Methods
    getTodayTasks() {
        const today = new Date().toDateString();
        return this.tasks.filter(task => {
            const taskDate = new Date(task.dueDate).toDateString();
            return taskDate === today;
        });
    }

    formatDate(date) {
        const today = new Date();
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === tomorrow.toDateString()) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString();
        }
    }

    // Gamification
    awardXP(amount) {
        this.studyStats.xp += amount;

        // Check for level up
        while (this.studyStats.xp >= this.studyStats.xpToNextLevel) {
            this.studyStats.level++;
            this.studyStats.xp -= this.studyStats.xpToNextLevel;
            this.studyStats.xpToNextLevel += 100; // Increase XP requirement

            this.showNotification(`Level Up! You are now level ${this.studyStats.level}! 🎉`, 'success');
        }

        this.updateXPBar();
        this.saveToStorage();
    }

    updateXPBar() {
        const percentage = (this.studyStats.xp / this.studyStats.xpToNextLevel) * 100;
        document.getElementById('xp-progress').style.width = `${percentage}%`;
        document.getElementById('user-level').textContent = this.studyStats.level;
        document.getElementById('current-xp').textContent = this.studyStats.xp;
        document.getElementById('max-xp').textContent = this.studyStats.xpToNextLevel;
    }

    checkAchievements() {
        const completedTasks = this.tasks.filter(t => t.completed).length;

        // Study Warrior achievement
        if (completedTasks >= 10 && !this.achievements[1].earned) {
            this.achievements[1].earned = true;
            this.showNotification('Achievement Unlocked: Study Warrior! ⚔️', 'success');
            this.awardXP(50);
        }

        // Time Master achievement
        if (this.studyStats.pomodoroSessions >= 20 && !this.achievements[3].earned) {
            this.achievements[3].earned = true;
            this.showNotification('Achievement Unlocked: Time Master! ⏰', 'success');
            this.awardXP(50);
        }

        this.saveToStorage();
        this.renderAchievements();
        this.renderProgress();
    }

    celebrateTaskCompletion(taskId) {
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskElement) {
            taskElement.classList.add('celebrate');
            setTimeout(() => {
                taskElement.classList.remove('celebrate');
            }, 600);
        }
    }

    deleteSubject(subjectId) {
        this.subjects = this.subjects.filter(s => s.id !== subjectId);
        this.saveToStorage();
        this.renderSubjects();
        this.showNotification('Subject deleted', 'warning');
    }

    // Notification System
    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        const notificationText = document.getElementById('notification-text');

        notificationText.textContent = message;
        notification.className = `notification ${type} show`;

        // Auto hide after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    // Data Persistence
    saveToStorage() {
        try {
            localStorage.setItem('studyPlannerTasks', JSON.stringify(this.tasks));
            localStorage.setItem('studyPlannerSubjects', JSON.stringify(this.subjects));
            localStorage.setItem('studyPlannerAchievements', JSON.stringify(this.achievements));
            localStorage.setItem('studyPlannerStats', JSON.stringify(this.studyStats));
        } catch (error) {
            console.error('Failed to save data to localStorage:', error);
        }
    }

    loadFromStorage() {
        try {
            const savedTasks = localStorage.getItem('studyPlannerTasks');
            const savedSubjects = localStorage.getItem('studyPlannerSubjects');
            const savedAchievements = localStorage.getItem('studyPlannerAchievements');
            const savedStats = localStorage.getItem('studyPlannerStats');

            if (savedTasks) {
                this.tasks = JSON.parse(savedTasks);
            }

            if (savedSubjects) {
                this.subjects = JSON.parse(savedSubjects);
            }

            if (savedAchievements) {
                this.achievements = JSON.parse(savedAchievements);
            }

            if (savedStats) {
                this.studyStats = { ...this.studyStats, ...JSON.parse(savedStats) };
            }
        } catch (error) {
            console.error('Failed to load data from localStorage:', error);
        }
    }
}

// Pomodoro Timer Class
class PomodoroTimer {
    constructor(app) {
        this.app = app;
        this.workTime = 25 * 60; // 25 minutes
        this.breakTime = 5 * 60; // 5 minutes
        this.currentTime = this.workTime;
        this.isRunning = false;
        this.isWorkSession = true;
        this.interval = null;

        this.setupEventListeners();
        this.updateDisplay();
    }

    setupEventListeners() {
        document.getElementById('start-timer').addEventListener('click', () => {
            this.start();
        });

        document.getElementById('pause-timer').addEventListener('click', () => {
            this.pause();
        });

        document.getElementById('reset-timer').addEventListener('click', () => {
            this.reset();
        });
    }

    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.interval = setInterval(() => {
                this.currentTime--;
                this.updateDisplay();
                this.updateProgress();

                if (this.currentTime <= 0) {
                    this.complete();
                }
            }, 1000);

            document.getElementById('start-timer').textContent = 'Running...';
            document.getElementById('start-timer').disabled = true;
        }
    }

    pause() {
        if (this.isRunning) {
            this.isRunning = false;
            clearInterval(this.interval);
            document.getElementById('start-timer').textContent = 'Resume';
            document.getElementById('start-timer').disabled = false;
        }
    }

    reset() {
        this.isRunning = false;
        clearInterval(this.interval);
        this.currentTime = this.isWorkSession ? this.workTime : this.breakTime;
        this.updateDisplay();
        this.updateProgress();

        document.getElementById('start-timer').textContent = 'Start';
        document.getElementById('start-timer').disabled = false;
    }

    complete() {
        this.isRunning = false;
        clearInterval(this.interval);

        if (this.isWorkSession) {
            // Work session completed
            this.app.studyStats.pomodoroSessions++;
            this.app.awardXP(15);
            this.app.showNotification('Work session completed! Time for a break! 🎉', 'success');

            // Switch to break
            this.isWorkSession = false;
            this.currentTime = this.breakTime;
            document.getElementById('timer-label').textContent = 'Break Time';
        } else {
            // Break completed
            this.app.showNotification('Break over! Ready for another work session? 💪', 'success');

            // Switch to work
            this.isWorkSession = true;
            this.currentTime = this.workTime;
            document.getElementById('timer-label').textContent = 'Focus Time';
        }

        this.updateDisplay();
        this.updateProgress();
        this.updateStats();
        this.app.checkAchievements();

        document.getElementById('start-timer').textContent = 'Start';
        document.getElementById('start-timer').disabled = false;

        // Play notification sound (if supported)
        this.playNotificationSound();
    }

    updateDisplay() {
        const minutes = Math.floor(this.currentTime / 60);
        const seconds = this.currentTime % 60;
        const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        document.getElementById('timer-display').textContent = display;

        // Update page title
        document.title = `${display} - StudyMaster`;
    }

    updateProgress() {
        const totalTime = this.isWorkSession ? this.workTime : this.breakTime;
        const progress = (totalTime - this.currentTime) / totalTime;
        const circumference = 2 * Math.PI * 90; // radius = 90
        const offset = circumference - (progress * circumference);

        document.getElementById('progress-ring').style.strokeDashoffset = offset;
    }

    updateStats() {
        document.getElementById('sessions-completed').textContent = this.app.studyStats.pomodoroSessions;
        const focusHours = (this.app.studyStats.pomodoroSessions * 25) / 60;
        document.getElementById('focus-time').textContent = `${focusHours.toFixed(1)}h`;
    }

    playNotificationSound() {
        // Create a simple beep sound
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 800;
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
            console.log('Audio notification not supported');
        }
    }
}

// Initialize the app when DOM is loaded
let app;

document.addEventListener('DOMContentLoaded', () => {
    app = new StudyPlanner();

    // Add some sample tasks for demo
    if (app.tasks.length === 0) {
        const sampleTasks = [
            {
                id: Date.now() - 3,
                title: "Review Calculus Chapter 3",
                subject: "Mathematics",
                priority: "High",
                dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
                estimatedTime: 90,
                completed: false,
                createdAt: new Date().toISOString()
            },
            {
                id: Date.now() - 2,
                title: "Complete Physics Lab Report",
                subject: "Physics",
                priority: "Medium",
                dueDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0], // Day after tomorrow
                estimatedTime: 120,
                completed: false,
                createdAt: new Date().toISOString()
            },
            {
                id: Date.now() - 1,
                title: "Read History Article on WWII",
                subject: "History",
                priority: "Low",
                dueDate: new Date().toISOString().split('T')[0], // Today
                estimatedTime: 45,
                completed: true,
                createdAt: new Date().toISOString()
            }
        ];

        app.tasks = sampleTasks;
        app.saveToStorage();
        app.renderTasks();
        app.renderDashboard();
    }
});

// Service Worker for offline functionality (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}