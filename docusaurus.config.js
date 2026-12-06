// @ts-check
import {themes as prismThemes} from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Omar Alobaid',
  tagline: 'M.Sc. student, Automation, Robotics and Control, TU Chemnitz',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  // Change when the site is deployed (e.g. GitHub Pages).
  url: 'https://omaroped.github.io',
  baseUrl: '/',
  organizationName: 'omaroped',
  projectName: 'omaroped.github.io',

  onBrokenLinks: 'throw',
  // Section ids on the home page are plain ids, which the anchor checker can't see.
  onBrokenAnchors: 'ignore',

  // English at the root, German under /de/. Visitors whose browser prefers
  // German are sent to /de/ on their first visit (src/clientModules/language.js).
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'de'],
    localeConfigs: {
      en: {label: 'English', htmlLang: 'en'},
      de: {label: 'Deutsch', htmlLang: 'de'},
    },
  },

  clientModules: [
    './src/clientModules/language.js',
    './src/clientModules/fonts.js',
    './src/clientModules/reveal.js',
    './src/clientModules/scrollspy.js',
  ],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: false,
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: {
        defaultMode: 'dark',
        disableSwitch: true,
        respectPrefersColorScheme: false,
      },
      navbar: {
        title: 'Omar Alobaid',
        items: [
          {to: '/thesis', label: 'Thesis', position: 'left'},
          {to: '/nanosen', label: 'NanoSen', position: 'left'},
          {to: '/#experience', activeBaseRegex: '^/#$', label: 'Experience', position: 'left'},
          {to: '/#ai-engineering', activeBaseRegex: '^/#$', label: 'AI engineering', position: 'left'},
          {to: '/#skills', activeBaseRegex: '^/#$', label: 'Skills', position: 'left'},
          {to: '/#contact', activeBaseRegex: '^/#$', label: 'Contact', position: 'left'},
          {type: 'localeDropdown', position: 'right'},
          {
            href: 'https://github.com/omaroped',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        copyright: `© ${new Date().getFullYear()} Omar Alobaid · Kleve, Germany`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};

export default config;
