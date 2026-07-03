// Authentication Module (Demo Mode with localStorage)
import { auth, db } from './firebase-config.js';

// Check auth state on page load
auth.onAuthStateChanged(user => {
    if (user) {
        console.log('User logged in:', user.email);
    } else {
        const protectedPages = ['dashboard.html', 'planner.html', 'backlog.html', 'notes.html', 'community.html'];
        const currentPage = window.location.pathname.split('/').pop();
        
        if (protectedPages.includes(currentPage)) {
            window.location.href = 'login.html';
        }
    }
});

// Email/password login
export async function signInWithEmail(email, password) {
    await auth.signInWithEmailAndPassword(email, password);
    window.location.href = 'dashboard.html';
}

// Sign up
export async function signUp(email, password, displayName) {
    const result = await auth.createUserWithEmailAndPassword(email, password);
    const user = result.user;
    if (user.updateProfile) {
        await user.updateProfile({ displayName });
    } else {
        user.displayName = displayName;
        localStorage.setItem('elevenSquadUser', JSON.stringify(user));
    }
    window.location.href = 'dashboard.html';
}

// Quick Demo Login
export async function demoLogin() {
    await auth.signInWithEmailAndPassword('demo@elevensquad.com', 'Demo123!');
    window.location.href = 'dashboard.html';
}

// Logout
export async function logout() {
    await auth.signOut();
    window.location.href = 'index.html';
}
