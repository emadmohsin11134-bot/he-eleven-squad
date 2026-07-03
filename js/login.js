// Login Page JS
import { signInWithEmail, demoLogin } from './auth.js';

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const demoBtn = document.getElementById('demoLoginBtn');
    
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            await signInWithEmail(email, password);
        });
    }
    
    if (demoBtn) {
        demoBtn.addEventListener('click', demoLogin);
    }
});
