const registerForm = document.getElementById('registerForm');
const loginForm = document.getElementById('loginForm');
const registerMsg = document.getElementById('registerMsg');
const loginMsg = document.getElementById('loginMsg');
const authViews = document.getElementById('authViews');
const dashboardView = document.getElementById('dashboardView');
const userName = document.getElementById('userName');
const userEmail = document.getElementById('userEmail');
const protectedData = document.getElementById('protectedData');
const logoutBtn = document.getElementById('logoutBtn');

function showMsg(el, text, isError = false) {
  el.textContent = text;
  el.className = isError ? 'msg error' : 'msg';
}

function showDashboard(user) {
  authViews.style.display = 'none';
  dashboardView.style.display = 'block';
  userName.textContent = user.name;
  userEmail.textContent = user.email;
  loadProtectedData();
}

function showAuthViews() {
  authViews.style.display = 'grid';
  dashboardView.style.display = 'none';
}

async function loadProtectedData() {
  try {
    const res = await fetch('/api/protected/dashboard-data', { credentials: 'include' });
    const data = await res.json();
    if (!res.ok) {
      protectedData.textContent = data.error || 'Could not load protected data.';
      return;
    }
    protectedData.textContent = data.message;
  } catch (err) {
    protectedData.textContent = 'Network error loading protected data.';
  }
}

async function checkSession() {
  try {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    if (res.ok) {
      const data = await res.json();
      showDashboard(data.user);
    } else {
      showAuthViews();
    }
  } catch (err) {
    showAuthViews();
  }
}

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;

  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();

    if (!res.ok) {
      showMsg(registerMsg, data.error || 'Registration failed', true);
      return;
    }

    showMsg(registerMsg, 'Account created! Logging you in...');
    setTimeout(() => showDashboard(data.user), 500);
  } catch (err) {
    showMsg(registerMsg, 'Network error. Please try again.', true);
  }
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (!res.ok) {
      showMsg(loginMsg, data.error || 'Login failed', true);
      return;
    }

    showMsg(loginMsg, 'Login successful!');
    setTimeout(() => showDashboard(data.user), 300);
  } catch (err) {
    showMsg(loginMsg, 'Network error. Please try again.', true);
  }
});

logoutBtn.addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
  showAuthViews();
  registerForm.reset();
  loginForm.reset();
});

// on load, check if a valid session cookie already exists
checkSession();
