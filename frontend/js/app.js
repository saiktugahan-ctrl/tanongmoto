document.getElementById('signup-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const full_name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;

    const data = await apiFetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ full_name, email, password })
    });

    // Ayaw i-save ang session para dili modiretso sa dashboard/onboarding
    e.target.reset();

    // I-switch balik sa Log In tab (kung naay tab button/link sa imong HTML)
    const loginTabBtn = document.querySelector('[data-bs-target="#login-tab"], #login-tab-btn, [data-tab="login"]');
    if (loginTabBtn) {
      loginTabBtn.click();
    }

    showAuthAlert('Account created! Please log in with your email and password.', 'success');
  } catch (err) {
    showAuthAlert(err.message);
  }
});