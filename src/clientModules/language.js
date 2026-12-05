import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';

// The site opens in the visitor's language: German if the browser lists German
// before English, English otherwise. This happens once per browser; after that,
// the language picked in the navbar menu is kept.

const KEY = 'site-language';

function prefersGerman() {
  const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
  const first = langs.map((l) => l.toLowerCase().slice(0, 2)).find((l) => l === 'de' || l === 'en');
  return first === 'de';
}

if (ExecutionEnvironment.canUseDOM) {
  let stored = null;
  try {
    stored = window.localStorage.getItem(KEY);
  } catch (error) {
    // Storage can be blocked (private mode); then the browser language decides each visit.
    console.warn('Language choice cannot be stored:', error);
  }
  const wanted = stored || (prefersGerman() ? 'de' : 'en');
  const { pathname, search, hash } = window.location;
  const onGerman = pathname === '/de' || pathname.startsWith('/de/');
  if (wanted === 'de' && !onGerman) {
    window.location.replace(`/de${pathname}${search}${hash}`);
  } else if (wanted === 'en' && onGerman && !stored) {
    window.location.replace(`${pathname.slice(3) || '/'}${search}${hash}`);
  }
}

// The navbar language menu loads the other language as a new page, so the
// choice is stored when one of its links is clicked.
if (ExecutionEnvironment.canUseDOM) {
  document.addEventListener(
    'click',
    (event) => {
      const link = event.target.closest && event.target.closest('.navbar a[lang]');
      if (!link) return;
      try {
        window.localStorage.setItem(KEY, link.getAttribute('lang').slice(0, 2) === 'de' ? 'de' : 'en');
      } catch (error) {
        console.warn('Language choice cannot be stored:', error);
      }
    },
    true,
  );
}
