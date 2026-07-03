// Dashboard JavaScript
import { auth, db } from './firebase-config.js';
import { logout } from './auth.js';

let pomodoroTimer = null;
let pomodoroSeconds = 25 * 60;
let pomodoroRunning = false;

let routines = [
    { id: '1', title: 'Complete Physics DPP', subject: 'Physics', time: '09:00', priority: 'High', completed: false },
    { id: '2', title: 'Chemistry Revision', subject: 'Chemistry', time: '10:30', priority: 'Medium', completed: true },
    { id: '3', title: 'Math Practice', subject: 'Mathematics', time: '14:00', priority: 'High', completed: false }
];

let notes = [];

document.addEventListener('DOMContentLoaded', () => {
    initTimeDisplay();
    initSidebar();
    initRoutineCheck();
    initPomodoro();
    initLogoutBtn();
    initModals();
    loadUserData();
    loadRoutines();
    loadStats();
});

// Update greeting and time
function initTimeDisplay() {
    updateTime();
    setInterval(updateTime, 1000);
}

function updateTime() {
    const now = new Date();
    const timeEl = document.getElementById('currentTime');
    const dateEl = document.getElementById('currentDate');
    const greetingEl = document.getElementById('welcomeGreeting');
    
    if (timeEl) {
        timeEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    if (dateEl) {
        dateEl.textContent = now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }
    if (greetingEl) {
        const hour = now.getHours();
        let greeting = 'Good Evening';
        if (hour < 12) greeting = 'Good Morning';
        else if (hour < 18) greeting = 'Good Afternoon';
        
        const user = auth.currentUser;
        const name = user?.displayName || 'User';
        greetingEl.textContent = `${greeting}, ${name}!`;
    }
}

// Sidebar toggle
function initSidebar() {
    const toggleBtn = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    
    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }
}

// Routine checkbox handlers
function initRoutineCheck() {
    renderRoutines();
}

function renderRoutines() {
    const routineList = document.getElementById('routineList');
    if (!routineList) return;
    
    if (routines.length === 0) {
        routineList.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                You haven't planned your day yet.
            </div>
        `;
    } else {
        routineList.innerHTML = routines.map(routine => `
            <div class="routine-item ${routine.completed ? 'completed' : ''}" data-id="${routine.id}">
                <div class="routine-check" data-checked="${routine.completed}" onclick="toggleRoutine('${routine.id}')">
                    <i class="fas fa-check"></i>
                </div>
                <div class="routine-info">
                    <h4>${routine.title}</h4>
                    <p class="routine-meta">${routine.subject} • ${routine.time} • ${routine.priority} Priority</p>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                    <button onclick="editRoutine('${routine.id}')" class="btn btn-outline" style="padding: 0.25rem 0.75rem; font-size: 0.875rem;">Edit</button>
                    <button onclick="deleteRoutine('${routine.id}')" class="btn btn-outline" style="padding: 0.25rem 0.75rem; font-size: 0.875rem; color: #ef4444;">Delete</button>
                </div>
            </div>
        `).join('');
    }
    
    updateStats();
}

window.toggleRoutine = function(id) {
    routines = routines.map(r => r.id === id ? { ...r, completed: !r.completed } : r);
    saveRoutines();
    renderRoutines();
};

window.deleteRoutine = function(id) {
    if (confirm('Are you sure you want to delete this routine?')) {
        routines = routines.filter(r => r.id !== id);
        saveRoutines();
        renderRoutines();
    }
};

window.editRoutine = function(id) {
    const routine = routines.find(r => r.id === id);
    if (!routine) return;
    
    // Populate modal with existing data
    document.getElementById('routineId').value = id;
    document.getElementById('routineTitle').value = routine.title;
    document.getElementById('routineSubject').value = routine.subject;
    document.getElementById('routineTime').value = routine.time;
    document.getElementById('routinePriority').value = routine.priority;
    document.getElementById('routineModalTitle').textContent = 'Edit Routine';
    
    // Open modal
    document.getElementById('routineModal').style.display = 'flex';
};

// Pomodoro Timer
function initPomodoro() {
    const pomodoroToggleBtn = document.getElementById('pomodoroToggleBtn');
    const startBtn = document.getElementById('pomodoroStartBtn');
    const resetBtn = document.getElementById('pomodoroResetBtn');
    
    if (startBtn) {
        startBtn.addEventListener('click', togglePomodoro);
    }
    if (pomodoroToggleBtn) {
        pomodoroToggleBtn.addEventListener('click', togglePomodoro);
    }
    if (resetBtn) {
        resetBtn.addEventListener('click', resetPomodoro);
    }
    
    updatePomodoroDisplay();
}

function togglePomodoro() {
    pomodoroRunning = !pomodoroRunning;
    const startBtn = document.getElementById('pomodoroStartBtn');
    const quickBtn = document.getElementById('pomodoroToggleBtn');
    
    if (pomodoroRunning) {
        if (startBtn) startBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
        if (quickBtn) {
            quickBtn.innerHTML = '<i class="fas fa-pause"></i> Pause Pomodoro';
        }
        startTimer();
    } else {
        if (startBtn) startBtn.innerHTML = '<i class="fas fa-play"></i> Start';
        if (quickBtn) {
            quickBtn.innerHTML = '<i class="fas fa-play"></i> Start Pomodoro';
        }
        stopTimer();
    }
}

function startTimer() {
    if (pomodoroTimer) return;
    pomodoroTimer = setInterval(() => {
        pomodoroSeconds--;
        if (pomodoroSeconds <= 0) {
            pomodoroSeconds = 25 * 60;
            togglePomodoro();
            alert('🎉 Pomodoro complete! Time for a break!');
        }
        updatePomodoroDisplay();
    }, 1000);
}

function stopTimer() {
    if (pomodoroTimer) {
        clearInterval(pomodoroTimer);
        pomodoroTimer = null;
    }
}

function resetPomodoro() {
    stopTimer();
    pomodoroRunning = false;
    pomodoroSeconds = 25 * 60;
    
    const startBtn = document.getElementById('pomodoroStartBtn');
    const quickBtn = document.getElementById('pomodoroToggleBtn');
    
    if (startBtn) startBtn.innerHTML = '<i class="fas fa-play"></i> Start';
    if (quickBtn) {
        quickBtn.innerHTML = '<i class="fas fa-play"></i> Start Pomodoro';
    }
    updatePomodoroDisplay();
}

function updatePomodoroDisplay() {
    const display = document.getElementById('pomodoroDisplay');
    if (display) {
        const minutes = Math.floor(pomodoroSeconds / 60).toString().padStart(2, '0');
        const seconds = (pomodoroSeconds % 60).toString().padStart(2, '0');
        display.textContent = `${minutes}:${seconds}`;
    }
}

// Logout
function initLogoutBtn() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
}

// Modals
function initModals() {
    const addRoutineBtn = document.getElementById('addRoutineBtn');
    const addNoteBtn = document.getElementById('addNoteBtn');
    const closeRoutineBtn = document.getElementById('closeRoutineModal');
    const closeNoteBtn = document.getElementById('closeNoteModal');
    const saveRoutineBtn = document.getElementById('saveRoutineBtn');
    const saveNoteBtn = document.getElementById('saveNoteBtn');
    const routineModal = document.getElementById('routineModal');
    const noteModal = document.getElementById('noteModal');
    
    if (addRoutineBtn && routineModal) {
        addRoutineBtn.addEventListener('click', () => {
            // Reset modal for adding new
            document.getElementById('routineId').value = '';
            document.getElementById('routineTitle').value = '';
            document.getElementById('routineModalTitle').textContent = 'Add New Routine';
            routineModal.style.display = 'flex';
        });
    }
    if (addNoteBtn && noteModal) {
        addNoteBtn.addEventListener('click', () => {
            noteModal.style.display = 'flex';
        });
    }
    if (closeRoutineBtn && routineModal) {
        closeRoutineBtn.addEventListener('click', () => {
            routineModal.style.display = 'none';
        });
    }
    if (closeNoteBtn && noteModal) {
        closeNoteBtn.addEventListener('click', () => {
            noteModal.style.display = 'none';
        });
    }
    if (saveRoutineBtn) {
        saveRoutineBtn.addEventListener('click', saveRoutine);
    }
    if (saveNoteBtn) {
        saveNoteBtn.addEventListener('click', saveNote);
    }
    // Close on overlay click
    if (routineModal) {
        routineModal.addEventListener('click', (e) => {
            if (e.target === routineModal) routineModal.style.display = 'none';
        });
    }
    if (noteModal) {
        noteModal.addEventListener('click', (e) => {
            if (e.target === noteModal) noteModal.style.display = 'none';
        });
    }
}

function saveRoutine() {
    const id = document.getElementById('routineId').value;
    const title = document.getElementById('routineTitle').value;
    const subject = document.getElementById('routineSubject').value;
    const time = document.getElementById('routineTime').value;
    const priority = document.getElementById('routinePriority').value;
    
    if (!title || !time) {
        alert('Please fill in all required fields!');
        return;
    }
    
    if (id) {
        // Update existing routine
        routines = routines.map(r => 
            r.id === id ? { ...r, title, subject, time, priority } : r
        );
    } else {
        // Add new routine
        routines.push({
            id: Date.now().toString(),
            title: title,
            subject: subject,
            time: time,
            priority: priority,
            completed: false
        });
    }
    
    saveRoutines();
    renderRoutines();
    
    // Clear and close modal
    document.getElementById('routineId').value = '';
    document.getElementById('routineTitle').value = '';
    document.getElementById('routineModalTitle').textContent = 'Add New Routine';
    document.getElementById('routineModal').style.display = 'none';
}

function saveNote() {
    const title = document.getElementById('noteTitle').value;
    const content = document.getElementById('noteContent').value;
    
    if (!title || !content) {
        alert('Please fill in all required fields!');
        return;
    }
    
    notes.push({
        id: Date.now().toString(),
        title: title,
        content: content,
        createdAt: Date.now()
    });
    
    saveNotes();
    
    // Clear and close modal
    document.getElementById('noteTitle').value = '';
    document.getElementById('noteContent').value = '';
    document.getElementById('noteModal').style.display = 'none';
    
    alert('Note saved! You can view it in the Notes page!');
}

// Data management
function loadUserData() {
    const user = auth.currentUser;
    if (user) {
        const userNameEl = document.getElementById('userName');
        if (userNameEl) {
            userNameEl.textContent = user.displayName || 'Student';
        }
    }
}

function loadRoutines() {
    const savedRoutines = localStorage.getItem('elevenSquadRoutines');
    if (savedRoutines) {
        routines = JSON.parse(savedRoutines);
    }
    renderRoutines();
}

function saveRoutines() {
    localStorage.setItem('elevenSquadRoutines', JSON.stringify(routines));
}

function loadNotes() {
    const savedNotes = localStorage.getItem('elevenSquadNotes');
    if (savedNotes) {
        notes = JSON.parse(savedNotes);
    }
}

function saveNotes() {
    localStorage.setItem('elevenSquadNotes', JSON.stringify(notes));
}

function loadStats() {
    const savedStreak = localStorage.getItem('elevenSquadStreak');
    const savedXP = localStorage.getItem('elevenSquadXP');
    if (savedStreak) {
        document.getElementById('streakValue').textContent = savedStreak;
    }
    if (savedXP) {
        document.getElementById('xpValue').textContent = savedXP;
    }
}

function updateStats() {
    const totalTasks = routines.length;
    const completedTasks = routines.filter(r => r.completed).length;
    const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    const progressValueEl = document.querySelector('.progress-value');
    const progressCircleEl = document.getElementById('progressCircle');
    const detailValueEls = document.querySelectorAll('.detail-value');
    
    if (progressValueEl) {
        progressValueEl.textContent = `${percentage}%`;
    }
    
    if (progressCircleEl) {
        const circumference = 251.2; // 2 * PI * 40
        const offset = circumference - (percentage / 100) * circumference;
        progressCircleEl.style.strokeDashoffset = offset;
    }
    
    if (detailValueEls.length >= 2) {
        detailValueEls[0].textContent = `${completedTasks}/${totalTasks}`;
    }
}
