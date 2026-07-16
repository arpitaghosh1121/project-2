// AI Resume Analyzer - Universal Analyze Button Protection
// Fixes all Analyze CTA buttons + smart redirects

document.addEventListener('DOMContentLoaded', function() {
    protectAnalyzeButtons();
    initNavbar();
    initForms();
});

// ================= 1. UNIVERSAL ANALYZE PROTECTION =================
function protectAnalyzeButtons() {
    // Catch ALL Analyze buttons by class OR text
    const analyzeSelectors = [
        '.analyze-btn',
        'a[href="upload.html"]',
        'a[href*="analyze"]',
        '.btn[href*="upload"]'
    ];
    
    analyzeSelectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(button => {
            button.style.cursor = 'pointer';
            button.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                if (isLoggedIn()) {
                    window.location.href = 'upload.html';
                } else {
                    // Save intention for smart redirect
                    sessionStorage.setItem('redirectAfterLogin', 'upload.html');
                    window.location.href = 'login.html';
                }
            });
        });
    });
}

// ================= 2. LOGIN SMART REDIRECT =================
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail')?.value?.trim().toLowerCase() || '';
    const password = document.getElementById('loginPassword')?.value || '';
    
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
        alert('Invalid credentials');
        return;
    }
    
    localStorage.setItem('loggedInUser', JSON.stringify(user));
    
    // Smart redirect
    const redirectUrl = sessionStorage.getItem('redirectAfterLogin') || 'dashboard.html';
    sessionStorage.removeItem('redirectAfterLogin');
    window.location.href = redirectUrl;
}

// ================= 3. UTILITIES =================
function isLoggedIn() {
    try {
        const user = JSON.parse(localStorage.getItem('loggedInUser') || 'null');
        return user && user.email;
    } catch {
        return false;
    }
}

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem('users') || '[]');
    } catch {
        return [];
    }
}

function logout() {
    localStorage.removeItem('loggedInUser');
    sessionStorage.clear();
    window.location.href = 'index.html';
}

// ================= 4. NAVBAR =================
function initNavbar() {
    const hamburger = document.getElementById('hamburger');
    if (hamburger) {
        const navMenu = document.getElementById('nav-menu');
        hamburger.onclick = () => navMenu.classList.toggle('active');
    }
    
    // Logout buttons
    document.querySelectorAll('[onclick="logout()"], .logout-btn, #logoutBtn').forEach(btn => {
        btn.onclick = (e) => {
            e.preventDefault();
            logout();
        };
    });
}

// ================= 5. FORMS =================
function initForms() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);

    const signupForm = document.getElementById('signupForm');
    if (signupForm) signupForm.addEventListener('submit', handleSignup);
}

function handleSignup(e) {
    e.preventDefault();
    
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim().toLowerCase();
    const password = document.getElementById('signupPassword').value;
    
    if (!name || !email || !password.length < 6) {
        alert('Complete all fields (password 6+ chars)');
        return;
    }
    
    const users = getUsers();
    if (users.some(u => u.email === email)) {
        alert('Email exists');
        return;
    }
    
    users.push({ name, email, password });
    localStorage.setItem('users', JSON.stringify(users));
    
    // Auto-login
    localStorage.setItem('loggedInUser', JSON.stringify({ name, email }));
    
    const redirectUrl = sessionStorage.getItem('redirectAfterLogin') || 'dashboard.html';
    sessionStorage.removeItem('redirectAfterLogin');
    window.location.href = redirectUrl;
}

