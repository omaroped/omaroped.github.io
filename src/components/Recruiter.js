import React from 'react';
import Link from '@docusaurus/Link';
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
  return (
    <section className={styles.glance} aria-labelledby="glance-title">
      <h2 id="glance-title" className={styles.glanceTitle}>
        {de ? 'Auf einen Blick' : 'At a glance'}
      </h2>
      <dl className={styles.facts}>
        {FACTS.map(([en, deLabel, enValue, deValue]) => (
          <div key={en} className={styles.fact}>
            <dt>{de ? deLabel : en}</dt>
            <dd>{de ? deValue : enValue}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.reach}>
        <a href="mailto:omar.alobaid@hsrw.org">omar.alobaid@hsrw.org</a>
        <a href="https://www.linkedin.com/in/omar-alobaid-28270a185">LinkedIn</a>
        <a href="https://github.com/omaroped">GitHub</a>
      </div>
    </section>
  );
}

const DEEPWIRE_STATS = [
  ['45', 'concepts, each an animation you step through plus a quiz', 'Konzepte, jedes eine schrittweise Animation mit Quiz'],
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
            {de ? 'DeepWire: Software bauen mit einem Team aus KI-Agenten' : 'DeepWire: building software with a team of AI agents'}
          </h2>
          <p className={pageStyles.sectionDesc}>
            {de
              ? 'Eigenes Projekt seit September 2026, live als Beta. Eine Lernplattform für Netzwerke, Robotik und Python, zuerst auf Arabisch, geschrieben von KI-Coding-Agenten, die ich steuere.'
              : 'Own project since September 2026, live as a beta. An Arabic-first learning site for networking, robotics and Python, written by AI coding agents that I direct.'}
          </p>
        </div>

        <div className={pageStyles.card}>
          <p className={styles.body}>
            {de
              ? 'DeepWire erklärt ein technisches Konzept in unter zehn Minuten als Animation, durch die man Schritt für Schritt geht, mit einem kurzen Quiz am Ende. Die Seite läuft auf Handy und Desktop, auf Arabisch und Englisch.'
              : 'DeepWire teaches one technical concept in under ten minutes as an animation you step through, with a short quiz at the end. It runs on phones and desktops, in Arabic and English.'}
          </p>
          <p className={styles.body}>
            {de
              ? 'Den Code haben größtenteils KI-Agenten geschrieben, bis zu neun parallel (GLM-Agenten auf z.ai, Gemini in Antigravity, Claude Code als Prüfer). Meine Arbeit war das Engineering darum herum:'
              : 'Most of the code was written by AI agents, up to nine at a time (GLM agents on z.ai, Gemini in Antigravity, Claude Code as reviewer). My work was the engineering around them:'}
          </p>
          <ul className={styles.body}>
            <li>
              {de
                ? 'Ein einseitiger Produktplan, auf den sich jede Aufgabe beziehen muss, damit die Agenten bauen, was Lernende brauchen.'
                : 'A one-page product plan that every task has to point to, so the agents build what learners need.'}
            </li>
            <li>
              {de
                ? 'Schriftliche Regeln für die Agenten: was sie ändern dürfen, wie sie Arbeit belegen, wann sie stoppen.'
                : 'Written rules for the agents: what they may change, how they prove their work, when they stop.'}
            </li>
            <li>
              {de
                ? 'Automatische Prüfungen, die jede Änderung vor dem Release bestehen muss: Lint, Tests und Bildvergleiche gegen 1.620 Referenz-Frames, in 8 GitHub-Actions-Workflows.'
                : 'Automated checks every change has to pass before it ships: lint, tests and image comparison against 1,620 reference frames, in 8 GitHub Actions workflows.'}
            </li>
            <li>
              {de
                ? 'Jedes Ergebnis gegen den Plan prüfen und Arbeit zurückschicken, deren Bild nicht zum Text passt.'
                : 'Reviewing each result against the plan, and sending back work whose picture does not match its text.'}
            </li>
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
            <span className={styles.note}>
              {de ? 'Der Code ist privat; ich zeige ihn gern im Gespräch.' : 'The code is private; happy to walk you through it.'}
            </span>
          </div>
          <p className={styles.note} style={{ marginTop: '16px', marginBottom: 0 }}>
            {de
              ? 'Auch diese Website ist so entstanden, mit Claude Code; jede Zahl darauf ist gegen die Quelldokumente geprüft.'
              : 'This website was built the same way, with Claude Code; every number on it is checked against the source documents.'}
          </p>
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
