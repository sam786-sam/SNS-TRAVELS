// frontend/js/auth.js (Final Version)
document.addEventListener('DOMContentLoaded', () => {
    if(!window.SNS) return alert("CRITICAL ERROR: common.js failed to load.");
    
    const { $, apiPost } = window.SNS;
    const loginForm = $('#loginForm');
    const registerForm = $('#registerForm');

    if (loginForm) {
        loginForm.addEventListener('submit', async e => {
            e.preventDefault();
            const email = $('#email').value;
            const password = $('#password').value;
            try {
                const res = await apiPost('/auth/login', { email, password });
                localStorage.setItem('token', res.token);
                localStorage.setItem('user', JSON.stringify(res.user));
                window.location.href = res.user.role === 'admin' ? '/admin-dashboard.html' : '/';
            } catch (err) {
                alert(`Login failed: ${err.message}`);
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', async e => {
            e.preventDefault();
            const full_name = $('#name').value.trim();
            const email = $('#email').value.trim();
            const phone = $('#phone').value.trim();
            const password = $('#password').value;
            try {
                await apiPost('/auth/register', { full_name, email, phone, password });
                alert('Registration successful! Please login.');
                window.location.href = '/login.html';
            } catch (err) {
                alert(`Registration failed: ${err.message}`);
            }
        });
    }
});