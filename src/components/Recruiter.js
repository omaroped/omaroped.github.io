import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useGerman from './useGerman';
import styles from './Recruiter.module.css';
import pageStyles from '../pages/index.module.css';

// The three home-page blocks a recruiter scans for: the facts at a glance,
// the AI engineering project, and every skill with the project that shows it.
// Sources: the Werkstudent CVs (career/documents/latex_source/cv_werkstudent_*),
// the thesis, the NanoSen report, and the deepwire repo (PRODUCT.md,
// docs/counts.json, git history, .github/workflows).

const FACTS = [
  ['Looking for', 'Gesucht', 'Working student role in robotics or embedded development', 'Werkstudentenstelle in Robotik oder Embedded-Entwicklung'],
  [
    'Hours',
    'Umfang',
    'Up to 20 h a week in the semester, full-time in the breaks · on site or remote',
    'Bis zu 20 Std. pro Woche im Semester, Vollzeit in den Semesterferien · vor Ort oder remote',
  ],
  ['Studying', 'Studium', 'M.Sc. Automation, Robotics and Control, TU Chemnitz', 'M.Sc. Automation, Robotics and Control, TU Chemnitz'],
  ['Degree', 'Abschluss', 'B.Sc. Mechatronic Systems Engineering, HSRW Kleve, 2026', 'B.Sc. Mechatronic Systems Engineering, HSRW Kleve, 2026'],
  ['Languages', 'Sprachen', 'Arabic (native) · English (C1) · German (B1)', 'Arabisch (Muttersprache) · Englisch (C1) · Deutsch (B1)'],
  ['Based in', 'Wohnort', 'Kleve, Germany', 'Kleve, Deutschland'],
];

export function AtAGlance() {
  const de = useGerman();
  const photo = useBaseUrl('/img/omar.jpg');
  return (
    <section className={styles.glance} aria-labelledby="glance-title">
      <h2 id="glance-title" className={styles.glanceTitle}>
        {de ? 'Auf einen Blick' : 'At a glance'}
      </h2>
      <div className={styles.glanceBody}>
        <img className={styles.photo} src={photo} alt="Omar Alobaid" width="320" height="320" loading="lazy" />
        <dl className={styles.facts}>
          {FACTS.map(([en, deLabel, enValue, deValue]) => (
            <div key={en} className={styles.fact}>
              <dt>{de ? deLabel : en}</dt>
              <dd>{de ? deValue : enValue}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={styles.reach}>
        <a href="mailto:omar.alobaid@hsrw.org">omar.alobaid@hsrw.org</a>
        <a href="https://www.linkedin.com/in/omar-alobaid-28270a185">LinkedIn</a>
        <a href="https://github.com/omaroped">GitHub</a>
      </div>
    </section>
  );
}

const DEEPWIRE_STATS = [
  ['45', 'concepts, each with animation and quiz', 'Konzepte, jedes mit Animation und Quiz'],
  ['218', 'quiz questions', 'Quizfragen'],
  ['2,500+', 'commits since September 2026', 'Commits seit September 2026'],
];

export function AiEngineering() {
  const de = useGerman();
  return (
    <section id="ai-engineering" className={pageStyles.section}>
      <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <div className={pageStyles.sectionHeader}>
          <span className={pageStyles.sectionPill}>AI Engineering</span>
          <h2 className={pageStyles.sectionTitle}>
            {de ? 'DeepWire: Software bauen mit KI-Agenten' : 'DeepWire: building software with AI agents'}
          </h2>
          <p className={pageStyles.sectionDesc}>
            {de
              ? 'Eigenes Projekt, live als Beta: eine Lernplattform für Netzwerke, Robotik und Python, gebaut von KI-Agenten, die ich steuere.'
              : 'Own project, live as a beta: a learning site for networking, robotics and Python, built by AI agents that I direct.'}
          </p>
        </div>

        <div className={pageStyles.card}>
          <ul className={styles.body} style={{ marginTop: 0 }}>
            {(de
              ? [
                  'Bis zu 9 KI-Coding-Agenten parallel gesteuert (Claude Code, Gemini, GLM)',
                  'Produktplan und Regeln geschrieben, nach denen sie arbeiten',
                  'Automatische Prüfungen für jede Änderung: CI und Bildvergleiche',
                ]
              : [
                  'Directed up to 9 AI coding agents in parallel (Claude Code, Gemini, GLM)',
                  'Wrote the product plan and the rules they work by',
                  'Automated checks on every change: CI and visual tests',
                ]
            ).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

          <div className={styles.miniStats}>
            {DEEPWIRE_STATS.map(([n, en, deText]) => (
              <div key={n}>
                <div className={styles.miniNumber}>{n}</div>
                <div className={styles.miniLabel}>{de ? deText : en}</div>
              </div>
            ))}
          </div>

          <div className={styles.tags}>
            {['Claude Code', 'Multi-agent workflow', 'Next.js', 'React', 'TypeScript', 'GitHub Actions', 'Vercel'].map((t) => (
              <span key={t} className={pageStyles.techTag}>
                {t}
              </span>
            ))}
          </div>

          <div className={styles.actions}>
            <a className={pageStyles.primaryBtn} href="https://deepwire.vercel.app">
              {de ? 'Live-Seite öffnen' : 'Open the live site'}
            </a>
            <a className={styles.note} href="https://github.com/omaroped/deepwire">
              {de ? 'Code auf GitHub (Open Source, MIT)' : 'Code on GitHub (open source, MIT)'}
            </a>
          </div>
        </div>

        <div className={pageStyles.card} style={{ marginTop: '1.5rem' }}>
          <h3 style={{ marginTop: 0 }}>Qabas Studio</h3>
          <p className={styles.body} style={{ marginTop: 0 }}>
            {de
              ? 'Ein freier Design-Editor für arabische Posts und Karussells. Ich habe ihn gebaut, weil die meisten Design-Tools arabischen Text noch kaputt machen (abgeschnittene Vokalzeichen, falsches Rechts-nach-links). Nur frei lizenzierte Schriften; Export als PNG, PDF und MP4.'
              : 'A free design editor for Arabic posts and carousels. I built it because most design tools still break Arabic text (cut-off diacritics, broken right-to-left). Openly licensed fonts only; PNG, PDF and MP4 export.'}
          </p>
          <div className={styles.tags}>
            {['Next.js', 'React', 'TypeScript', 'RTL', 'Arabic typography', 'Cloudflare Pages'].map((t) => (
              <span key={t} className={pageStyles.techTag}>
                {t}
              </span>
            ))}
          </div>
          <div className={styles.actions}>
            <a className={pageStyles.primaryBtn} href="https://qabas-studio-v2.pages.dev">
              {de ? 'Live-Seite öffnen' : 'Open the live site'}
            </a>
            <a className={styles.note} href="https://github.com/omaroped/qabas-studio-v2">
              {de ? 'Code auf GitHub (Open Source, MIT)' : 'Code on GitHub (open source, MIT)'}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// Where each skill was used. A skill with no project link is from coursework.
const PROOF = {
  thesis: { en: 'Thesis', de: 'Bachelorarbeit', to: '/thesis' },
  nanosen: { en: 'NanoSen', de: 'NanoSen', to: '/nanosen' },
  deepwire: { en: 'DeepWire', de: 'DeepWire', to: '/#ai-engineering' },
  site: { en: 'This site', de: 'Diese Website', href: 'https://github.com/omaroped/omaroped.github.io' },
  lab: { en: 'Lab project', de: 'Laborprojekt', to: '/#projects' },
  study: { en: 'Coursework', de: 'Studium' },
};

const SKILLS = [
  {
    en: 'AI engineering',
    de: 'AI Engineering',
    items: [
      ['Claude Code', null, ['deepwire', 'site']],
      ['Multi-agent workflow', 'Multi-Agenten-Workflow', ['deepwire']],
      ['Plans and rules for AI agents', 'Pläne und Regeln für KI-Agenten', ['deepwire']],
      ['Automated checks (CI)', 'Automatische Prüfungen (CI)', ['deepwire', 'site']],
    ],
  },
  {
    en: 'Robotics',
    de: 'Robotik',
    items: [
      ['ROS 2 Humble', null, ['thesis']],
      ['Nav2', null, ['thesis']],
      ['MoveIt 2', null, ['thesis']],
      ['Gazebo', null, ['thesis']],
      ['TF2 / URDF', null, ['thesis']],
      ['OpenCV / AprilTag', null, ['thesis']],
    ],
  },
  {
    en: 'Programming',
    de: 'Programmierung',
    items: [
      ['Python', null, ['thesis', 'nanosen']],
      ['C (ESP-IDF)', null, ['nanosen']],
      ['MATLAB', null, ['study']],
      ['Bash', null, ['study']],
    ],
  },
  {
    en: 'Embedded and hardware',
    de: 'Embedded und Hardware',
    items: [
      ['ESP32', null, ['nanosen']],
      ['I2C / UART', null, ['nanosen', 'lab']],
      ['Raspberry Pi', null, ['lab']],
      ['Soldering, prototypes', 'Löten, Prototypen', ['nanosen']],
      ['SolidWorks', null, ['study']],
    ],
  },
  {
    en: 'Data and desktop apps',
    de: 'Daten und Desktop-Apps',
    items: [
      ['SciPy / NumPy', null, ['nanosen']],
      ['Matplotlib', null, ['nanosen']],
      ['Tkinter', null, ['nanosen']],
      ['Git / Linux', null, ['thesis', 'deepwire']],
    ],
  },
  {
    en: 'Languages',
    de: 'Sprachen',
    items: [
      ['Arabic', 'Arabisch', [], 'native', 'Muttersprache'],
      ['English', 'Englisch', [], 'C1', 'C1'],
      ['German', 'Deutsch', [], 'B1', 'B1'],
    ],
  },
];

function Proof({ id, de }) {
  const p = PROOF[id];
  const label = de ? p.de : p.en;
  if (p.to) {
    return (
      <Link className={styles.proof} to={p.to}>
        {label}
      </Link>
    );
  }
  if (p.href) {
    return (
      <a className={styles.proof} href={p.href}>
        {label}
      </a>
    );
  }
  return <span className={styles.proofPlain}>{label}</span>;
}

export function SkillsWithProof() {
  const de = useGerman();
  return (
    <section id="skills" className={pageStyles.sectionAlt}>
      <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <div className={pageStyles.sectionHeader}>
          <span className={pageStyles.sectionPill}>{de ? 'Kenntnisse' : 'Skills'}</span>
          <h2 className={pageStyles.sectionTitle}>{de ? 'Kenntnisse und wo ich sie eingesetzt habe' : 'Skills, and where I used them'}</h2>
          <p className={pageStyles.sectionDesc}>
            {de
              ? 'Jede Kenntnis verlinkt auf das Projekt, das sie zeigt.'
              : 'Each skill links to the project that shows it.'}
          </p>
        </div>
        <div className={styles.skillGrid}>
          {SKILLS.map((group) => (
            <div key={group.en} className={pageStyles.card} style={{ padding: '20px' }}>
              <h3 className={styles.groupTitle}>{de ? group.de : group.en}</h3>
              <ul className={styles.skillList}>
                {group.items.map(([name, deName, proofs, level, deLevel]) => (
                  <li key={name} className={styles.skillRow}>
                    <span className={styles.skillName}>{de && deName ? deName : name}</span>
                    <span className={styles.proofs}>
                      {level && <span className={styles.proofPlain}>{de ? deLevel : level}</span>}
                      {proofs.map((id) => (
                        <Proof key={id} id={id} de={de} />
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
