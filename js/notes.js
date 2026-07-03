// Notes Page JavaScript
import { auth } from './firebase-config.js';
import { logout } from './auth.js';

let notes = [];

document.addEventListener('DOMContentLoaded', () => {
    initSidebar();
    initLogoutBtn();
    initNoteModal();
    loadNotes();
    loadUserData();
});

function initSidebar() {
    const toggleBtn = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }
}

function initLogoutBtn() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
}

function loadUserData() {
    const user = auth.currentUser;
    if (user) {
        const userNameEl = document.getElementById('userName');
        if (userNameEl) {
            userNameEl.textContent = user.displayName || 'Student';
        }
    }
}

function initNoteModal() {
    const addBtn = document.getElementById('addNoteBtnPage');
    const closeBtn = document.getElementById('closeNoteModalPage');
    const saveBtn = document.getElementById('saveNoteBtnPage');
    const modal = document.getElementById('noteModalPage');
    
    if (addBtn && modal) {
        addBtn.addEventListener('click', () => modal.style.display = 'flex');
    }
    
    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => modal.style.display = 'none');
    }
    
    if (saveBtn) {
        saveBtn.addEventListener('click', saveNote);
    }
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.style.display = 'none';
        });
    }
}

function saveNote() {
    const title = document.getElementById('noteTitlePage').value;
    const content = document.getElementById('noteContentPage').value;
    
    if (!title || !content) {
        alert('Please fill in all fields!');
        return;
    }
    
    notes.push({
        id: Date.now().toString(),
        title,
        content,
        createdAt: Date.now()
    });
    
    saveNotes();
    renderNotes();
    
    document.getElementById('noteTitlePage').value = '';
    document.getElementById('noteContentPage').value = '';
    document.getElementById('noteModalPage').style.display = 'none';
}

window.deleteNote = function(id) {
    if (confirm('Are you sure you want to delete this note?')) {
        notes = notes.filter(n => n.id !== id);
        saveNotes();
        renderNotes();
    }
}

function loadNotes() {
    const saved = localStorage.getItem('elevenSquadNotes');
    if (saved) {
        notes = JSON.parse(saved);
    }
    renderNotes();
}

function saveNotes() {
    localStorage.setItem('elevenSquadNotes', JSON.stringify(notes));
}

function renderNotes() {
    const container = document.getElementById('notesContainer');
    
    if (!container) return;
    
    if (notes.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 4rem; color: var(--text-secondary);">
                <i class="fas fa-sticky-note" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                <p style="font-size: 1.125rem;">Start writing your first study note!</p>
            </div>
        `;
    } else {
        container.innerHTML = notes.map(note => `
            <div class="card" style="overflow: hidden;">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <h4 style="margin: 0;">${note.title}</h4>
                    <button onclick="deleteNote('${note.id}')" style="background: none; border: none; color: #ef4444; cursor: pointer;">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="card-body">
                    <p style="color: var(--text-secondary); white-space: pre-wrap; margin: 0;">
                        ${note.content.length > 300 ? note.content.substring(0, 300) + '...' : note.content}
                    </p>
                </div>
            </div>
        `).join('');
    }
}
