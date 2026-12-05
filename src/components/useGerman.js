import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

// True on the German build of the site. Components use it to pick their own
// labels; the page text itself lives in i18n/de/docusaurus-plugin-content-pages.
export default function useGerman() {
  return useDocusaurusContext().i18n.currentLocale === 'de';
}
