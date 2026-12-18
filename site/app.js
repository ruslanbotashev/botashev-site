const root = document.documentElement;
const isRu = (root.lang || '').toLowerCase().startsWith('ru');
const themeToggle = document.querySelector('.theme-toggle');

function getActiveTheme() {
  const current = root.dataset.theme;
  if (current === 'dark' || current === 'light') return current;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function syncThemeControl(theme) {
  if (!themeToggle) return;
  const isDark = theme === 'dark';
  themeToggle.setAttribute('aria-pressed', String(isDark));
  if (isRu) {
    themeToggle.setAttribute('title', isDark ? 'Переключить на светлую тему' : 'Переключить на тёмную тему');
  } else {
    themeToggle.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  }
}

syncThemeControl(getActiveTheme());

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = getActiveTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage may be unavailable in private contexts.
    }
    syncThemeControl(next);
  });
}

if (window.matchMedia) {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', (event) => {
    let saved = null;
    try {
      saved = localStorage.getItem('theme');
    } catch {
      saved = null;
    }
    if (saved !== 'light' && saved !== 'dark') {
      const next = event.matches ? 'dark' : 'light';
      root.dataset.theme = next;
      syncThemeControl(next);
    }
  });
}

// Keep the current section when switching between translated pages.
const languageLink = document.querySelector('.lang-switch a');
if (languageLink) {
  const alternate = new URL(languageLink.href);
  function syncLanguageLink() {
    alternate.hash = window.location.hash;
    languageLink.href = alternate.href;
  }
  syncLanguageLink();
  window.addEventListener('hashchange', syncLanguageLink);
}

// Legacy ?case=... redirect support on homepage
const incoming = new URL(window.location.href);
const legacyCase = incoming.searchParams.get('case');

if (legacyCase) {
  const caseLink = [...document.querySelectorAll('[data-case]')]
    .find((link) => link.dataset.case === legacyCase);

  if (caseLink) {
    const destination = new URL(caseLink.href);
    incoming.searchParams.delete('case');
    destination.search = incoming.search;
    destination.hash = incoming.hash;
    window.location.replace(destination);
  }
}

// Copy email helper
const copyButton = document.querySelector('.copy-email');
const address = document.querySelector('#email-address');
const status = document.querySelector('.copy-status');

if (copyButton && address && status && navigator.clipboard) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      status.textContent = isRu ? 'Скопировано' : 'Copied.';
    } catch {
      status.textContent = isRu ? 'Выделите адрес, чтобы скопировать.' : 'Select the email address to copy it.';
    }
  });
}
