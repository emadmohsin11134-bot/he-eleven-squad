// Signup Page JS
import { signUp, signInWithGoogle } from './auth.js';

document.addEventListener('DOMContentLoaded', () => {
    const signupForm = document.getElementById('signupForm');
    const googleBtn = document.getElementById('googleSignupBtn');
    
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const fullName = document.getElementById('fullName').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            await signUp(email, password, fullName);
        });
    }
    
    if (googleBtn) {
        googleBtn.addEventListener('click', signInWithGoogle);
    }
});
