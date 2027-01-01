// The page works without this file. It remembers the theme, keeps the section when the language changes,
// and loads the video and Ko-fi's card when a visitor asks for them.
const root = document.documentElement;
const systemDark = matchMedia('(prefers-color-scheme: dark)');

function savedTheme() {
  try {
    return localStorage.getItem('theme');
  } catch {
    return null;
  }
}

// This runs before the page is drawn, so the wrong theme never shows.
const saved = savedTheme();
if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;

function isDark() {
  return root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;
}

/** Opens the section that the address names, such as #help. */
function openSection() {
  const section = document.getElementById(location.hash.slice(1))?.closest('details');
  if (section) section.open = true;
}

document.addEventListener('DOMContentLoaded', () => {
  const themeButton = document.querySelector('.theme');
  const showTheme = () => themeButton.setAttribute('aria-pressed', String(isDark()));
  themeButton.hidden = false;
  showTheme();
  systemDark.addEventListener('change', showTheme);
  themeButton.addEventListener('click', () => {
    const theme = isDark() ? 'light' : 'dark';
    root.dataset.theme = theme;
    showTheme();
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // The browser blocks storage: the choice lasts until the page closes.
    }
  });

  const menu = document.querySelector('.languages');
  const closeMenu = () => {
    menu.open = false;
  };
  menu.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (link) link.hash = location.hash;
  });
  menu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    closeMenu();
    menu.querySelector('summary').focus();
  });
  menu.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) closeMenu();
  });
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target)) closeMenu();
  });

  const cardButton = document.querySelector('.open-card');
  cardButton.hidden = false;
  cardButton.addEventListener('click', () => {
    const card = document.getElementById('ko-fi-card').content.cloneNode(true).firstElementChild;
    const frame = card.querySelector('iframe');
    frame.addEventListener('load', () => {
      card.classList.remove('skeleton');
      card.removeAttribute('aria-busy');
    });
    cardButton.replaceWith(card);
    frame.focus();
  });

  const videoLink = document.querySelector('.video a');
  const picture = videoLink.querySelector('img');
  const showPicture = () => videoLink.parentElement.classList.remove('skeleton');
  if (picture.complete && picture.naturalWidth) showPicture();
  else picture.addEventListener('load', showPicture);
  videoLink.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const video = document.getElementById('video').content.cloneNode(true).firstElementChild;
    videoLink.replaceWith(video);
    video.focus();
  });

  openSection();
  addEventListener('hashchange', openSection);
});
