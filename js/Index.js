document.addEventListener('DOMContentLoaded', async () => {
  const { getToken, getUser, setAuth, clearAuth, showToast, get, post } = window.CafeAPI;

  const signInModalEl = document.getElementById('sign-inModal');
  const logInModalEl = document.getElementById('log-inModal');
  const signUpForm = document.getElementById('signUpForm');
  const loginForm = document.getElementById('loginForm');

  const signupName = document.getElementById('signupName');
  const signupEmail = document.getElementById('signupEmail');
  const signupPassword = document.getElementById('signupPassword');
  const signupFeedback = document.getElementById('signupFeedback');
  const signupSubmitBtn = document.getElementById('signupSubmitBtn');

  const loginEmail = document.getElementById('loginEmail');
  const loginPassword = document.getElementById('loginPassword');
  const loginFeedback = document.getElementById('loginFeedback');
  const loginSubmitBtn = document.getElementById('loginSubmitBtn');

  const authButtons = document.querySelector('.auth-buttons');
  const navAuthStatus = document.getElementById('navAuthStatus');

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function setInlineFeedback(el, msg) {
    if (!el) return;
    if (!msg) {
      el.classList.add('d-none');
      el.textContent = '';
    } else {
      el.classList.remove('d-none');
      el.textContent = msg;
    }
  }

  function renderAuthUI() {
    const user = getUser();

    if (navAuthStatus) {
      if (user) {
        navAuthStatus.innerHTML = `<span class="auth-nav-pill"><span class="signed-in-dot"></span>Hi, ${escapeHtml(user.name)}</span>`;
        navAuthStatus.classList.remove('d-none');
      } else {
        navAuthStatus.innerHTML = '';
        navAuthStatus.classList.add('d-none');
      }
    }

    if (!authButtons) return;

    if (user) {
      authButtons.innerHTML = `
        <div class="signed-in-badge" role="status" aria-live="polite">
          <span class="signed-in-dot" aria-hidden="true"></span>
          <div>
            <strong>Signed in as ${escapeHtml(user.name)}</strong>
            <div style="font-size: 0.8rem; opacity: 0.9;">${escapeHtml(user.email)}</div>
          </div>
          <button id="logoutBtn" type="button" class="btn btn-sm btn-light ms-1" style="border-radius: 10px;">
            Log out
          </button>
        </div>
      `;

      document.getElementById('logoutBtn')?.addEventListener('click', () => {
        clearAuth();
        renderAuthUI();
        showToast('Logged out successfully', 'info');
      });
    } else {
      authButtons.innerHTML = `
        <button class="btn btn-dark" data-bs-toggle="modal" data-bs-target="#sign-inModal"
          style="border-radius: 12px;">Sign-in <ion-icon name="person-add-outline"></ion-icon></button>
        <button id="login" class="btn btn-light" data-bs-toggle="modal" data-bs-target="#log-inModal"
          style="border-radius: 12px;">Log-in <ion-icon name="person-outline"></ion-icon></button>
      `;
    }
  }

  if (getToken()) {
    try {
      const res = await get('/auth/me');
      if (res?.data) {
        setAuth(res.data, getToken());
      }
    } catch (err) {
      if (err.message && /not authorized|token|invalid/i.test(err.message)) {
        clearAuth();
      }
    }
  }

  renderAuthUI();

  signUpForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    setInlineFeedback(signupFeedback, '');

    const name = signupName?.value.trim();
    const email = signupEmail?.value.trim();
    const password = signupPassword?.value || '';

    if (!name || !email || !password) {
      setInlineFeedback(signupFeedback, 'Please fill in your name, email, and password.');
      return;
    }
    if (password.length < 6) {
      setInlineFeedback(signupFeedback, 'Password must be at least 6 characters.');
      return;
    }

    signupSubmitBtn.disabled = true;
    signupSubmitBtn.textContent = 'Creating account...';

    try {
      const res = await post('/auth/register', { name, email, password });
      setAuth({ _id: res.data._id, name: res.data.name, email: res.data.email }, res.data.token);
      bootstrap.Modal.getOrCreateInstance(signInModalEl).hide();
      signUpForm.reset();
      renderAuthUI();
      showToast(`Account created! Signed in as ${res.data.name}`, 'success');
    } catch (err) {
      const msg = err.message === 'Failed to fetch'
        ? 'Auth server is offline. Start the backend server on port 5000.'
        : err.message;
      setInlineFeedback(signupFeedback, msg);
      showToast(msg, 'error');
    } finally {
      signupSubmitBtn.disabled = false;
      signupSubmitBtn.textContent = 'Sign Up';
    }
  });

  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    setInlineFeedback(loginFeedback, '');

    const email = loginEmail?.value.trim();
    const password = loginPassword?.value || '';

    if (!email || !password) {
      setInlineFeedback(loginFeedback, 'Please enter both email and password.');
      return;
    }

    loginSubmitBtn.disabled = true;
    loginSubmitBtn.textContent = 'Logging in...';

    try {
      const res = await post('/auth/login', { email, password });
      setAuth({ _id: res.data._id, name: res.data.name, email: res.data.email }, res.data.token);
      bootstrap.Modal.getOrCreateInstance(logInModalEl).hide();
      loginForm.reset();
      renderAuthUI();
      showToast(`Welcome back, ${res.data.name}!`, 'success');
    } catch (err) {
      const msg = err.message === 'Failed to fetch'
        ? 'Auth server is offline. Start the backend server on port 5000.'
        : err.message;
      setInlineFeedback(loginFeedback, msg);
      showToast(msg, 'error');
    } finally {
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.textContent = 'Login';
    }
  });
});
