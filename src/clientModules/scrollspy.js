import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';

// On the home page the navbar marks the section being read, and a thin bar
// under it shows how far down the page the visitor is. Docusaurus would mark
// every "/#..." link active at once (they all share the path "/"), so those
// links opt out with activeBaseRegex in docusaurus.config.js and get the
// "is-current" class from here instead.

const CURRENT = 'is-current';
let pending = false;
let bar = null;

function homePath() {
  return document.documentElement.lang === 'de' ? '/de/' : '/';
}

function onHome() {
  return window.location.pathname === homePath() || window.location.pathname === homePath().replace(/\/$/, '');
}

// The navbar link for a section: a "#id" link, or a page with the same name
// (the thesis section points at /thesis).
function linkFor(id) {
  const links = Array.from(document.querySelectorAll('.navbar a.navbar__link'));
  return (
    links.find((a) => (a.getAttribute('href') || '').endsWith(`#${id}`)) ||
    links.find((a) => (a.getAttribute('href') || '').replace(/\/$/, '').endsWith(`/${id}`))
  );
}

function update() {
  pending = false;
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const line = window.innerHeight * 0.35;
  let current = null;
  sections.forEach((s) => {
    if (s.getBoundingClientRect().top <= line) current = s;
  });
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  if (atBottom && sections.length) current = sections[sections.length - 1];

  const target = current ? linkFor(current.id) : null;
  document.querySelectorAll(`.navbar a.${CURRENT}`).forEach((a) => {
    if (a !== target) {
      a.classList.remove(CURRENT);
      a.removeAttribute('aria-current');
    }
  });
  if (target && !target.classList.contains(CURRENT)) {
    target.classList.add(CURRENT);
    target.setAttribute('aria-current', 'location');
  }

  if (bar) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
  }
}

function schedule() {
  if (pending) return;
  pending = true;
  window.requestAnimationFrame(update);
}

function clear() {
  document.querySelectorAll(`.navbar a.${CURRENT}`).forEach((a) => {
    a.classList.remove(CURRENT);
    a.removeAttribute('aria-current');
  });
  if (bar) {
    bar.remove();
    bar = null;
  }
}

export function onRouteDidUpdate() {
  if (!ExecutionEnvironment.canUseDOM) return;
  window.removeEventListener('scroll', schedule);
  window.removeEventListener('resize', schedule);
  clear();
  if (!onHome()) return;

  const nav = document.querySelector('.navbar');
  if (nav) {
    bar = document.createElement('div');
    bar.className = 'read-progress';
    bar.setAttribute('aria-hidden', 'true');
    nav.appendChild(bar);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  schedule();
}
