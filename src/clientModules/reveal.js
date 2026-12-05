import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';

// Content below the fold fades and slides in once it scrolls into view. Only the
// page sections are touched (the hero is left alone), and items inside a grid
// come in one after another. Nothing is hidden for visitors who ask for reduced
// motion, or before this script runs, so the page still reads without JS.

let observer = null;
let keyObserver = null;
let scrollPending = false;

// A jump to an anchor can skip past hidden items without them ever crossing the
// screen; show anything that is already above the viewport.
function revealPassed() {
  scrollPending = false;
  document.querySelectorAll('.rv:not(.rv-in)').forEach((el) => {
    if (el.getBoundingClientRect().bottom < 0) {
      el.classList.add('rv-in');
      if (observer) observer.unobserve(el);
    }
  });
}

function onScroll() {
  if (scrollPending) return;
  scrollPending = true;
  window.requestAnimationFrame(revealPassed);
}

function targets() {
  const list = [];
  document.querySelectorAll('main section > div > *').forEach((el) => {
    const { display } = window.getComputedStyle(el);
    if ((display === 'grid' || display === 'flex') && el.children.length > 1) {
      Array.from(el.children).forEach((child, i) => list.push([child, i]));
    } else {
      list.push([el, 0]);
    }
  });
  return list;
}

export function onRouteDidUpdate() {
  if (!ExecutionEnvironment.canUseDOM) return;
  if (observer) observer.disconnect();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('rv-in');
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px' },
  );

  if (keyObserver) keyObserver.disconnect();
  keyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('kw-on');
        keyObserver.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -15% 0px' },
  );

  targets().forEach(([el, i]) => {
    if (el.classList.contains('rv-in')) return;
    if (!el.classList.contains('rv')) {
      // Already on screen when the page opens: leave it as it is.
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.style.setProperty('--rv-delay', `${Math.min(i, 4) * 90}ms`);
      el.classList.add('rv');
    }
    observer.observe(el);
  });

  // Key words light up one after another inside each paragraph.
  document.querySelectorAll('mark.kw:not(.kw-on)').forEach((el) => {
    const siblings = Array.from(el.parentElement.querySelectorAll(':scope > mark.kw'));
    el.style.setProperty('--kw-delay', `${300 + siblings.indexOf(el) * 220}ms`);
    keyObserver.observe(el);
  });

  window.removeEventListener('scroll', onScroll);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
