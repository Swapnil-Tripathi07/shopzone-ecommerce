function switchAuthTab(mode) {
  const loginTab = document.getElementById('tabLogin');
  const regTab = document.getElementById('tabRegister');
  const loginForm = document.getElementById('loginForm');
  const regForm = document.getElementById('registerForm');
  const alertBox = document.getElementById('authAlert');

  alertBox.innerHTML = '';
  const isLogin = mode === 'login';
  loginTab.classList.toggle('active', isLogin);
  regTab.classList.toggle('active', !isLogin);
  loginForm.style.display = isLogin ? 'block' : 'none';
  regForm.style.display = isLogin ? 'none' : 'block';
}

function getRedirectTarget() {
  const params = new URLSearchParams(window.location.search);
  return params.get('redirect') || 'index.html';
}

async function handleLogin(e) {
  e.preventDefault();
  const alertBox = document.getElementById('authAlert');
  alertBox.innerHTML = '';

  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    Store.setToken(data.token);
    Store.setUser(data.user);
    await syncGuestCartToServer();
    window.location.href = getRedirectTarget();
  } catch (err) {
    alertBox.innerHTML = `<div class="alert alert-error">${escapeHTML(err.message)}</div>`;
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const alertBox = document.getElementById('authAlert');
  alertBox.innerHTML = '';

  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const phone = document.getElementById('regPhone').value.trim();
  const password = document.getElementById('regPassword').value;

  try {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, phone, password })
    });
    Store.setToken(data.token);
    Store.setUser(data.user);
    await syncGuestCartToServer();
    window.location.href = getRedirectTarget();
  } catch (err) {
    alertBox.innerHTML = `<div class="alert alert-error">${escapeHTML(err.message)}</div>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (Store.getToken()) {
    window.location.href = getRedirectTarget();
    return;
  }
  document.getElementById('loginForm').addEventListener('submit', handleLogin);
  document.getElementById('registerForm').addEventListener('submit', handleRegister);
});
