(() => {
  const page = document.getElementById('page-content');
  const message = document.getElementById('page-message');
  const logoutButton = document.getElementById('logout-button');

  const initialsFor = (name) =>
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'U';

  const loadAccount = async () => {
    const response = await window.AuthClient.authFetch('/profile');
    if (!response.ok) {
      window.location.replace('/signin?error=unauthorized');
      return;
    }

    const data = await response.json();
    const user = data.user;
    if (!user) {
      window.location.replace('/signin?error=unauthorized');
      return;
    }

    const name = typeof user.name === 'string' && user.name.trim() ? user.name : 'there';
    document.getElementById('welcome-name').textContent = name;
    document.getElementById('identity-name').textContent = name;
    document.getElementById('identity-email').textContent = user.email || 'Email unavailable';
    document.getElementById('account-label').textContent = user.email || name;
    document.getElementById('account-avatar').textContent = initialsFor(name);

    const methodLabels = { email: 'Email and password', google: 'Google' };
    const methods = Array.isArray(user.authMethods)
      ? user.authMethods.map((method) => methodLabels[method]).filter(Boolean)
      : [];
    document.getElementById('auth-methods').textContent = methods.join(' · ') || 'Unavailable';

    page.setAttribute('aria-busy', 'false');
  };

  logoutButton.addEventListener('click', async () => {
    logoutButton.disabled = true;
    logoutButton.textContent = 'Logging out…';
    const result = await window.AuthClient.logout();
    if (result.ok) {
      window.location.replace('/signin');
      return;
    }
    message.textContent = result.data?.error || 'Could not log out. Please try again.';
    logoutButton.disabled = false;
    logoutButton.textContent = 'Log out';
  });

  loadAccount().catch(() => {
    window.location.replace('/signin?error=unauthorized');
  });
})();
