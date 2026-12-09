document.getElementById('signup-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  if (btn) btn.disabled = true;

  const alertEl = document.getElementById('auth-alert');

  try {
    const full_name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;

    await apiFetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ full_name, email, password })
    });

    // I-clear ang sign up form
    e.target.reset();

    // Pangitaon ug i-click ang "Log In" tab button sa page
    const loginTabBtn = Array.from(document.querySelectorAll('button, a')).find(
      (el) => el.textContent.trim().toLowerCase() === 'log in'
    );
    if (loginTabBtn) {
      loginTabBtn.click();
    }

    // Ipakita ang green success message
    if (alertEl) {
      alertEl.className = 'alert alert-success py-2 small';
      alertEl.textContent = 'Account created! Please log in with your email and password.';
      alertEl.classList.remove('d-none');
    } else {
      alert('Account created! Please log in with your email and password.');
    }
  } catch (err) {
    if (alertEl) {
      alertEl.className = 'alert alert-danger py-2 small';
      alertEl.textContent = err.message;
      alertEl.classList.remove('d-none');
    } else {
      alert(err.message);
    }
  } finally {
    if (btn) btn.disabled = false;
  }
});