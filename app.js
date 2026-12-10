const registerBox = document.getElementById('register-box');
const loginBox = document.getElementById('login-box');
const dashboardBox = document.getElementById('dashboard-box');
const forgotBox = document.getElementById('forgot-box');
const confirmCodeBox = document.getElementById('confirm-code-box');
const resetBox = document.getElementById('reset-box');
const loginCodeBox = document.getElementById('login-code-box');
const mainContainer = document.querySelector('.container');
let passwordResetEmail = '';
let passwordResetCode = '';
let currentAccountEmail = '';
let loginChallengeEmail = '';
const themeToggle = document.getElementById('theme-toggle');
const themeOptions = document.getElementById('theme-options');
const sideMenu = document.getElementById('side-menu');
const sideMenuBackdrop = document.getElementById('side-menu-backdrop');
const sideMenuToggle = document.getElementById('dashboard-menu-toggle');
const sideMenuClose = document.getElementById('side-menu-close');
const darkModeToggle = document.getElementById('preference-dark-mode');
const emailNotificationsToggle = document.getElementById('preference-email-notifications');
const twoFactorPreviewToggle = document.getElementById('preference-two-factor-preview');
const emailNotificationsStatus = document.getElementById('email-notifications-status');
const toastNotification = document.getElementById('toast-notification');
const editProfileModal = document.getElementById('edit-profile-modal');
const editProfileForm = document.getElementById('edit-profile-form');
const editProfileNameInput = document.getElementById('edit-profile-name');
const editProfileEmailInput = document.getElementById('edit-profile-email');
const registerEmailInput = document.getElementById('reg-email');
const registerEmailError = document.getElementById('register-email-error');
let toastTimer;
let toastDismissTimer;
let profileModalReturnFocus;

function showToast(message) {
  window.clearTimeout(toastTimer);
  window.clearTimeout(toastDismissTimer);
  toastNotification.textContent = message;
  toastNotification.classList.remove('hidden');
  window.requestAnimationFrame(() => toastNotification.classList.add('is-visible'));

  toastTimer = window.setTimeout(() => {
    toastNotification.classList.remove('is-visible');
    toastDismissTimer = window.setTimeout(() => toastNotification.classList.add('hidden'), 200);
  }, 3000);
}

function openProfileModal(trigger) {
  profileModalReturnFocus = trigger;
  editProfileNameInput.value = document.getElementById('profile-name').textContent.trim();
  editProfileEmailInput.value = currentAccountEmail;
  editProfileModal.classList.remove('hidden');
  document.body.classList.add('profile-modal-open');
  mainContainer.inert = true;
  editProfileNameInput.focus();
}

function closeProfileModal() {
  editProfileModal.classList.add('hidden');
  document.body.classList.remove('profile-modal-open');
  mainContainer.inert = false;
  if (profileModalReturnFocus) profileModalReturnFocus.focus();
}

document.querySelectorAll('[data-legal-placeholder]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    showToast('Link placeholder: Connect your own legal pages.');
  });
});

document.getElementById('edit-profile-cancel').addEventListener('click', closeProfileModal);
editProfileModal.addEventListener('click', (event) => {
  if (event.target === editProfileModal) closeProfileModal();
});
editProfileForm.addEventListener('submit', (event) => {
  event.preventDefault();
  closeProfileModal();
  showToast('Profile updated successfully!');
});

function clearRegisterEmailError() {
  registerEmailError.classList.add('hidden');
  registerEmailInput.classList.remove('input-error');
  registerEmailInput.removeAttribute('aria-invalid');
}

function showRegisterEmailExistsError() {
  registerEmailError.classList.remove('hidden');
  registerEmailInput.classList.add('input-error');
  registerEmailInput.setAttribute('aria-invalid', 'true');
}

function setTheme(theme) {
  const selectedTheme = ['light', 'dark', 'custom'].includes(theme) ? theme : 'custom';
  document.body.dataset.theme = selectedTheme;
  darkModeToggle.checked = selectedTheme === 'dark';
  document.querySelectorAll('[data-theme-choice]').forEach((choice) => {
    choice.setAttribute('aria-pressed', String(choice.dataset.themeChoice === selectedTheme));
  });
}

function closeThemeOptions() {
  themeOptions.classList.add('hidden');
  themeToggle.setAttribute('aria-expanded', 'false');
  themeToggle.querySelector('span').textContent = '+';
}

function setSideMenuOpen(isOpen) {
  sideMenu.classList.toggle('is-open', isOpen);
  sideMenuBackdrop.classList.toggle('is-open', isOpen);
  sideMenu.setAttribute('aria-hidden', String(!isOpen));
  sideMenuBackdrop.setAttribute('aria-hidden', String(!isOpen));
  sideMenu.inert = !isOpen;
  sideMenuToggle.setAttribute('aria-expanded', String(isOpen));
  sideMenuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  document.body.classList.toggle('side-menu-open', isOpen);
  if (!isOpen) closeThemeOptions();
}

setTheme('custom');

registerEmailInput.addEventListener('input', clearRegisterEmailError);
document.getElementById('register-email-error-login').addEventListener('click', (event) => {
  event.preventDefault();
  document.getElementById('login-email').value = registerEmailInput.value.trim();
  clearRegisterEmailError();
  hideAll();
  loginBox.classList.remove('hidden');
});

if (window.location.href.endsWith('/?') || window.location.href.endsWith('?')) {
  const cleanPath = window.location.pathname === '/' ? '' : window.location.pathname.replace(/\/+$/, '');
  const cleanUrl = `${window.location.origin}${cleanPath}`;
  if (window.location.href !== cleanUrl) {
    window.history.replaceState({}, document.title, cleanUrl);
  }
}

// Helper to hide ALL boxes
function hideAll() {
  mainContainer.classList.remove('dashboard-active');
  document.body.classList.remove('dashboard-open');
  registerBox.classList.add('hidden');
  loginBox.classList.add('hidden');
  dashboardBox.classList.add('hidden');
  if (forgotBox) forgotBox.classList.add('hidden');
  if (confirmCodeBox) confirmCodeBox.classList.add('hidden');
  if (resetBox) resetBox.classList.add('hidden');
  if (loginCodeBox) loginCodeBox.classList.add('hidden');
}

function updateTwoStepUi(enabled, hasPassword = true) {
  const enableButton = document.getElementById('two-step-enable');
  const disableForm = document.getElementById('two-step-disable-form');
  document.getElementById('two-step-status').textContent = hasPassword
    ? enabled ? 'Email two-step verification is on.' : 'Email two-step verification is off.'
    : 'This account uses Google sign-in. Manage its verification through Google.';
  enableButton.classList.toggle('hidden', enabled || !hasPassword);
  disableForm.classList.toggle('hidden', !enabled);
  document.getElementById('two-step-setup-form').classList.add('hidden');
}

function showDashboard(email, twoStepEnabled, hasPassword, emailNotificationsEnabled = true) {
  hideAll();
  mainContainer.classList.add('dashboard-active');
  document.body.classList.add('dashboard-open');
  dashboardBox.classList.remove('hidden');
  currentAccountEmail = typeof email === 'string' ? email.trim() : '';
  const emailName = currentAccountEmail.split('@')[0].replace(/[._-]+/g, ' ').trim();
  document.getElementById('profile-avatar').textContent = currentAccountEmail.charAt(0).toUpperCase() || '?';
  document.getElementById('profile-name').textContent = emailName
    ? emailName.charAt(0).toUpperCase() + emailName.slice(1)
    : 'Account';
  document.getElementById('profile-email').textContent = currentAccountEmail;
  document.getElementById('account-email-display').textContent = currentAccountEmail;
  emailNotificationsToggle.checked = emailNotificationsEnabled !== false;
  emailNotificationsStatus.classList.add('hidden');
  twoFactorPreviewToggle.checked = false;
  updateTwoStepUi(Boolean(twoStepEnabled), hasPassword !== false);
  activateDashboardPanel('home-panel');
}

function activateDashboardPanel(panelId, restoreMenuFocus = false) {
  document.querySelectorAll('.side-menu-link').forEach((tab) => {
    const isActive = tab.dataset.panel === panelId;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });
  document.querySelectorAll('.dashboard-panel').forEach((panel) => {
    panel.classList.toggle('hidden', panel.id !== panelId);
  });
  setSideMenuOpen(false);
  if (restoreMenuFocus) sideMenuToggle.focus();
}

document.getElementById('dashboard-menu-toggle').addEventListener('click', (event) => {
  const isExpanded = event.currentTarget.getAttribute('aria-expanded') === 'true';
  setSideMenuOpen(!isExpanded);
  if (!isExpanded) sideMenuClose.focus();
});

sideMenuClose.addEventListener('click', () => {
  setSideMenuOpen(false);
  sideMenuToggle.focus();
});

sideMenuBackdrop.addEventListener('click', () => {
  setSideMenuOpen(false);
  sideMenuToggle.focus();
});

themeToggle.addEventListener('click', () => {
  const isExpanded = themeToggle.getAttribute('aria-expanded') === 'true';
  themeToggle.setAttribute('aria-expanded', String(!isExpanded));
  themeToggle.querySelector('span').textContent = isExpanded ? '+' : '-';
  themeOptions.classList.toggle('hidden', isExpanded);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!editProfileModal.classList.contains('hidden')) {
    closeProfileModal();
    return;
  }
  if (!sideMenu.classList.contains('is-open')) return;
  setSideMenuOpen(false);
  sideMenuToggle.focus();
});

document.querySelectorAll('[data-theme-choice]').forEach((button) => {
  button.addEventListener('click', () => {
    setTheme(button.dataset.themeChoice);
  });
});

darkModeToggle.addEventListener('change', () => {
  setTheme(darkModeToggle.checked ? 'dark' : 'custom');
  showToast('Preferences saved successfully!');
});

twoFactorPreviewToggle.addEventListener('change', () => {
  showToast('Preferences saved successfully!');
});

emailNotificationsToggle.addEventListener('change', async () => {
  const enabled = emailNotificationsToggle.checked;
  emailNotificationsToggle.disabled = true;
  emailNotificationsStatus.textContent = 'Saving preference...';
  emailNotificationsStatus.classList.remove('hidden');

  try {
    const response = await fetch('/preferences/email-notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to save email notification preference.');
    emailNotificationsToggle.checked = data.emailNotificationsEnabled;
    emailNotificationsStatus.textContent = 'Preference saved. Security and recovery emails remain enabled.';
    showToast('Preferences saved successfully!');
  } catch (error) {
    console.error('Could not save email notification preference:', error);
    emailNotificationsToggle.checked = !enabled;
    emailNotificationsStatus.textContent = error.message || 'Unable to save email notification preference.';
  } finally {
    emailNotificationsToggle.disabled = false;
  }
});

dashboardBox.addEventListener('click', (event) => {
  const tab = event.target.closest('[data-panel]');
  if (tab) {
    activateDashboardPanel(tab.dataset.panel, Boolean(tab.closest('#side-menu')));
    if (tab.dataset.details) {
      const details = Array.from(document.querySelectorAll(`#${tab.dataset.panel} details`))
        .find((item) => item.querySelector('summary').textContent.trim() === tab.dataset.details);
      if (details) details.open = true;
    }
  }
});

// Navigation Links
document.getElementById('show-login').addEventListener('click', (e) => { e.preventDefault(); hideAll(); loginBox.classList.remove('hidden'); });
document.getElementById('show-register').addEventListener('click', (e) => { e.preventDefault(); hideAll(); registerBox.classList.remove('hidden'); });

const showForgot = document.getElementById('show-forgot');
if (showForgot) showForgot.addEventListener('click', (e) => {
  e.preventDefault();
  document.getElementById('forgot-email').value = document.getElementById('login-email').value;
  hideAll();
  forgotBox.classList.remove('hidden');
});

const backToLogin = document.getElementById('back-to-login');
if (backToLogin) backToLogin.addEventListener('click', (e) => { e.preventDefault(); hideAll(); loginBox.classList.remove('hidden'); });

const backToLoginFromConfirm = document.getElementById('back-to-login-from-confirm');
if (backToLoginFromConfirm) backToLoginFromConfirm.addEventListener('click', (e) => {
  e.preventDefault();
  hideAll();
  loginBox.classList.remove('hidden');
});

const backToLoginFromReset = document.getElementById('back-to-login-from-reset');
if (backToLoginFromReset) backToLoginFromReset.addEventListener('click', (e) => {
  e.preventDefault();
  hideAll();
  loginBox.classList.remove('hidden');
});

const backToLoginFromCode = document.getElementById('back-to-login-from-code');
if (backToLoginFromCode) backToLoginFromCode.addEventListener('click', (event) => {
  event.preventDefault();
  hideAll();
  loginBox.classList.remove('hidden');
});

document.getElementById('logout-btn').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  button.disabled = true;

  try {
    const response = await fetch('/logout', { method: 'POST' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to sign out.');

    setTheme('custom');
    closeThemeOptions();
    hideAll();
    loginBox.classList.remove('hidden');
  } catch (error) {
    console.error('Sign-out failed:', error);
    alert(error.message || 'Failed to connect to the server.');
  } finally {
    button.disabled = false;
  }
});

async function signOutForDashboardAction() {
  const response = await fetch('/logout', { method: 'POST' });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Unable to sign out.');
  setTheme('custom');
  closeThemeOptions();
}

function showForgotPassword() {
  document.getElementById('forgot-email').value = currentAccountEmail;
  hideAll();
  forgotBox.classList.remove('hidden');
}

dashboardBox.addEventListener('click', async (event) => {
  const feature = event.target.closest('[data-dashboard-action]');
  if (!feature) return;

  try {
    if (feature.dataset.dashboardAction === 'profile-edit') {
      openProfileModal(feature);
    } else if (feature.dataset.dashboardAction === 'register') {
      await signOutForDashboardAction();
      hideAll();
      registerBox.classList.remove('hidden');
    } else if (feature.dataset.dashboardAction === 'password-reset') {
      await signOutForDashboardAction();
      showForgotPassword();
    } else if (feature.dataset.dashboardAction === 'recovery-codes') {
      activateDashboardPanel('info-panel');
      const recoveryDetails = Array.from(document.querySelectorAll('#info-panel details'))
        .find((details) => details.querySelector('summary').textContent.trim() === 'Password and security');
      if (recoveryDetails) recoveryDetails.open = true;
    }
  } catch (error) {
    console.error('Dashboard action failed:', error);
    alert(error.message || 'Failed to connect to the server.');
  }
});

function setupPasswordVisibility(checkboxId, passwordInputId) {
  const checkbox = document.getElementById(checkboxId);
  const passwordInput = document.getElementById(passwordInputId);

  checkbox.addEventListener('change', () => {
    passwordInput.type = checkbox.checked ? 'text' : 'password';
  });
}

setupPasswordVisibility('show-reg-pass', 'reg-password');
setupPasswordVisibility('show-login-pass', 'login-password');

document.getElementById('forgot-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('forgot-email').value.trim();
  const submitButton = e.currentTarget.querySelector('button[type="submit"]');
  const confirmCodeStatus = document.getElementById('confirm-code-status');
  const confirmCodeButton = document.getElementById('confirm-code-button');
  const revealConfirmation = () => {
    hideAll();
    confirmCodeBox.classList.remove('hidden');
      clearConfirmCodeError();
  };
  passwordResetEmail = email;
  passwordResetCode = '';
  confirmCodeStatus.textContent = 'Requesting your code...';
  confirmCodeButton.disabled = true;
  submitButton.disabled = true;
  const revealTimer = window.setTimeout(revealConfirmation, 2000);

  try {
    const response = await fetch('/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to request a reset code.');

    confirmCodeStatus.textContent = 'If an account exists for that email, a code has been sent.';
    confirmCodeButton.disabled = false;
    revealConfirmation();
  } catch (error) {
    window.clearTimeout(revealTimer);
    hideAll();
    forgotBox.classList.remove('hidden');
    console.error('Password reset request failed:', error);
    alert(error.message || 'Failed to connect to the server.');
  } finally {
    window.clearTimeout(revealTimer);
    submitButton.disabled = false;
  }
});

const confirmCodeForm = document.getElementById('confirm-code-form');
const confirmCodeInputs = Array.from(confirmCodeForm.querySelectorAll('.otp-box'));
const confirmCodeInput = document.getElementById('confirm-code');
const confirmCodeError = document.getElementById('confirm-code-error');
const confirmCodeErrorText = document.getElementById('confirm-code-error-text');

const showConfirmCodeError = (message) => {
  confirmCodeErrorText.textContent = message;
  confirmCodeError.classList.remove('hidden');
  confirmCodeInputs.forEach((input) => input.classList.add('input-error'));
};

const clearConfirmCodeError = () => {
  confirmCodeError.classList.add('hidden');
  confirmCodeInputs.forEach((input) => input.classList.remove('input-error'));
};

const syncConfirmCode = () => {
  confirmCodeInput.value = confirmCodeInputs.map((input) => input.value).join('');
};

confirmCodeInputs.forEach((input, index) => {
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '').slice(-1);
    syncConfirmCode();
    clearConfirmCodeError();

    if (input.value && index < confirmCodeInputs.length - 1) {
      confirmCodeInputs[index + 1].focus();
    }

    if (/^\d{6}$/.test(confirmCodeInput.value)) {
      confirmCodeForm.requestSubmit();
    }
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Backspace' && !input.value && index > 0) {
      confirmCodeInputs[index - 1].focus();
    }
  });

  input.addEventListener('paste', (event) => {
    event.preventDefault();
    const digits = (event.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);

    confirmCodeInputs.forEach((box, boxIndex) => {
      box.value = digits[boxIndex] || '';
    });
    syncConfirmCode();

    if (/^\d{6}$/.test(confirmCodeInput.value)) {
      confirmCodeInputs[confirmCodeInputs.length - 1].focus();
      confirmCodeForm.requestSubmit();
    } else {
      confirmCodeInputs[Math.min(digits.length, confirmCodeInputs.length - 1)].focus();
    }
  });
});

confirmCodeForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = document.getElementById('confirm-code').value.trim();
  if (!/^\d{6}$/.test(code)) {
    showConfirmCodeError('Enter all 6 digits.');
    document.getElementById('otp-1').focus();
    return;
  }
  clearConfirmCodeError();
  const submitButton = document.getElementById('confirm-code-button');
  submitButton.disabled = true;

  try {
    const response = await fetch('/verify-reset-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: passwordResetEmail, code })
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(response.status === 400 ? 'Code incorrect.' : data.error || 'Unable to verify the code.');
    }

    passwordResetCode = code;
    hideAll();
    resetBox.classList.remove('hidden');
  } catch (error) {
    console.error('Reset code verification failed:', error);
    showConfirmCodeError(error.message || 'Failed to connect to the server.');
  } finally {
    submitButton.disabled = false;
  }
});

document.getElementById('reset-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const newPassword = document.getElementById('new-password').value;
  const submitButton = e.currentTarget.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    const response = await fetch('/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: passwordResetEmail, code: passwordResetCode, newPassword })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to reset the password.');

    hideAll();
    loginBox.classList.remove('hidden');
    document.getElementById('login-email').value = passwordResetEmail;
    document.getElementById('login-password').value = '';
    document.getElementById('confirm-code').value = '';
    confirmCodeInputs.forEach((input) => {
      input.value = '';
    });
    document.getElementById('new-password').value = '';
    passwordResetEmail = '';
    passwordResetCode = '';
    alert(data.message);
  } catch (error) {
    console.error('Password reset failed:', error);
    alert(error.message || 'Failed to connect to the server.');
  } finally {
    submitButton.disabled = false;
  }
});

document.getElementById('login-code-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const codeInput = document.getElementById('login-code');
  const submitButton = event.currentTarget.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    const response = await fetch('/verify-login-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginChallengeEmail, code: codeInput.value.trim() })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to verify the sign-in code.');

    loginChallengeEmail = '';
    codeInput.value = '';
    showDashboard(data.email, data.twoStepEnabled, data.hasPassword, data.emailNotificationsEnabled);
  } catch (error) {
    console.error('Sign-in code verification failed:', error);
    alert(error.message || 'Failed to connect to the server.');
  } finally {
    submitButton.disabled = false;
  }
});

document.getElementById('two-step-enable').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  button.disabled = true;

  try {
    const response = await fetch('/security/two-step/request', { method: 'POST' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to request a verification code.');

    document.getElementById('two-step-status').textContent =
      `A verification code was sent to ${currentAccountEmail}.`;
    document.getElementById('two-step-setup-form').classList.remove('hidden');
    document.getElementById('two-step-setup-code').focus();
  } catch (error) {
    console.error('Could not start two-step verification:', error);
    alert(error.message || 'Failed to connect to the server.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('two-step-setup-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    const response = await fetch('/security/two-step/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: document.getElementById('two-step-setup-code').value.trim() })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to confirm the verification code.');

    document.getElementById('two-step-setup-code').value = '';
    updateTwoStepUi(true);
  } catch (error) {
    console.error('Could not enable two-step verification:', error);
    alert(error.message || 'Failed to connect to the server.');
  } finally {
    submitButton.disabled = false;
  }
});

document.getElementById('two-step-disable-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    const response = await fetch('/security/two-step/disable', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: document.getElementById('two-step-current-password').value
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to turn off two-step verification.');

    document.getElementById('two-step-current-password').value = '';
    updateTwoStepUi(false);
  } catch (error) {
    console.error('Could not disable two-step verification:', error);
    alert(error.message || 'Failed to connect to the server.');
  } finally {
    submitButton.disabled = false;
  }
});

document.querySelectorAll('[data-google-signin]').forEach((button) => {
  button.addEventListener('click', () => {
    const email = document.getElementById('reg-email').value.trim();
    const loginHint = email ? `?login_hint=${encodeURIComponent(email)}` : '';
    window.location.assign(`/auth/google${loginHint}`);
  });
});

const authNotice = new URLSearchParams(window.location.search).get('authNotice');
if (authNotice) {
  const messages = {
    googleUnavailable: 'Google sign-in is not configured for this site.',
    googleFailed: 'Google sign-in could not be completed. Please try again.',
    googleEmail: 'Google sign-in requires a verified email address.',
    googleTwoStep: 'This account has email two-step verification enabled. Sign in with email and password to receive your verification code.'
  };
  if (messages[authNotice]) {
    document.getElementById('error-text').textContent = messages[authNotice];
    document.getElementById('error-msg').classList.remove('hidden');
  }
  window.history.replaceState({}, document.title, window.location.pathname);
}

// Handle Registration
document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearRegisterEmailError();
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;

  try {
    const response = await fetch('/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    
    if (response.ok) {
      showDashboard(data.email, data.twoStepEnabled, data.hasPassword, data.emailNotificationsEnabled);
    } else if (data.error === 'Email Already exists') {
      showRegisterEmailExistsError();
    } else {
      alert("Error: " + data.error);
    }
  } catch (error) {
    console.error("Fetch error:", error);
    alert("Failed to connect to the server. Is server.js running?");
  }
});

// Handle Login
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    const response = await fetch('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    
    if (response.status === 202 && data.twoStepRequired) {
      loginChallengeEmail = email.trim();
      document.getElementById('login-code-status').textContent =
        `Enter the verification code sent to ${loginChallengeEmail}.`;
      hideAll();
      loginCodeBox.classList.remove('hidden');
    } else if (response.ok) {
      showDashboard(data.email, data.twoStepEnabled, data.hasPassword, data.emailNotificationsEnabled);
    } else {
      alert("Error: " + data.error);
    }
  } catch (error) {
    console.error("Fetch error:", error);
    alert("Failed to connect to the server. Is server.js running?");
  }
});

async function restoreDashboardSession() {
  try {
    const response = await fetch('/me');
    if (response.status === 401) return;
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to restore your sign-in.');

    showDashboard(data.email, data.twoStepEnabled, data.hasPassword, data.emailNotificationsEnabled);
  } catch (error) {
    console.error('Could not restore sign-in:', error);
  }
}

restoreDashboardSession();