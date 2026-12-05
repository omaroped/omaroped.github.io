import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import StackingRobot from '@site/src/components/StackingRobot';
import Key from '@site/src/components/Key';
import styles from '@site/src/pages/index.module.css';

// German copy of src/pages/index.js. Every statement matches the English page,
// which is backed by the thesis, the NanoSen report and the CV. Keep both in step.

const text = { color: 'var(--ink-2)', lineHeight: '1.7', fontSize: '1rem' };
const muted = { color: 'var(--ink-3)', fontSize: '0.92rem' };

function SectionHeader({ pill, title, desc }) {
  return (
    <div className={styles.sectionHeader}>
      <span className={styles.sectionPill}>{pill}</span>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {desc && <p className={styles.sectionDesc}>{desc}</p>}
    </div>
  );
}

function Tags({ items }) {
  return (
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
      {items.map((item) => (
        <span key={item} className={styles.techTag}>
          {item}
        </span>
      ))}
    </div>
  );
}

function HeroHeader() {
  return (
    <header className={styles.heroBanner}>
      <div className={styles.heroContent}>
        <p className={styles.eyebrow}>Omar Alobaid · Robotik, Embedded, ROS 2</p>
        <h1 className={styles.heroTitle}>Ich baue Roboter und messe dann, ob sie funktionieren.</h1>
        <p className={styles.heroSubtitle}>
          M.Sc.-Student in Automation, Robotics and Control an der TU Chemnitz, mit einem B.Sc. in Mechatronic
          Systems Engineering von der Hochschule Rhein-Waal, Kleve. Ich baue Roboter und eingebettete Systeme
          und messe dann, ob sie wirklich funktionieren: einen autonomen mobilen Manipulator in ROS 2 für meine
          Bachelorarbeit und bei NanoSen einen drahtlosen Sensor-Prototyp mit eigener Firmware und Desktop-App.
        </p>

        <div className={styles.heroActions}>
          <Link className={styles.primaryBtn} to="/thesis">
            Bachelorarbeit
          </Link>
          <Link className={styles.secondaryBtn} to="/nanosen">
            NanoSen-Projekt
          </Link>
          <a className={styles.secondaryBtn} href="#contact">
            Kontakt
          </a>
        </div>

        <StackingRobot />

        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>20 / 20</div>
            <div className={styles.statLabel}>Simulationsläufe, die alle drei Würfel gestapelt haben</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>8.5 mm</div>
            <div className={styles.statLabel}>größter Versatz eines Würfels zum darunterliegenden, über diese Läufe</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>7 von 10</div>
            <div className={styles.statLabel}>der letzten Missionen am echten Roboter bauten einen vollen Stapel in einem Start</div>
          </div>
        </div>
      </div>
    </header>
  );
}

function ThesisSection() {
  const img = useBaseUrl('/img/thesis/carry.jpg');
  return (
    <section id="thesis" className={styles.section}>
      <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <SectionHeader
          pill="Bachelorarbeit"
          title="Autonome mobile Manipulation"
          desc="Hochschule Rhein-Waal, Abschluss 2026. Ein mobiler Roboter, der Würfel aufnimmt und sie selbstständig auf einem zweiten Tisch stapelt."
        />
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
            alignItems: 'center',
          }}
        >
          <div className={styles.card}>
            <p style={{ ...text, marginTop: 0 }}>
              Eine AgileX-LIMO-PRO-Basis mit einem myCobot-280-Arm fährt zu einem Tisch, findet mit ihrer
              Tiefenkamera einen Würfel, greift ihn, bringt ihn zu einem zweiten Tisch und stapelt ihn &mdash;
              dreimal, ohne menschlichen Eingriff. Ich habe die Pipeline in <Key>ROS 2</Key> mit <Key>Nav2</Key> und <Key>MoveIt 2</Key> gebaut,
              in <Key>Gazebo</Key> ausgewertet und dann auf den echten Roboter übertragen.
            </p>
            <p style={{ ...text, marginBottom: '16px' }}>
              Die Kamera sieht nichts, was näher als 0,30 m ist, und der Arm reicht nur 0,24 m weit. Der Roboter
              kann den Würfel also nie sehen, während er ihn greift. Diese eine Messung hat das ganze Design geprägt.
            </p>
            <ul style={{ ...muted, paddingLeft: '20px', marginBottom: '20px', lineHeight: '1.8' }}>
              <li>20 von 20 Simulationsläufen stapelten alle drei Würfel, keiner mehr als 8,5 mm versetzt.</li>
              <li>7 der letzten 10 echten Missionen bauten einen vollen Stapel in einem Start.</li>
              <li>Jeder versuchte Griff hielt: 50 von 50 am echten Roboter.</li>
            </ul>
            <Tags items={['ROS 2 Humble', 'Nav2', 'MoveIt 2', 'Gazebo', 'OpenCV', 'AprilTag', 'Python']} />
            <div style={{ marginTop: '20px' }}>
              <Link className={styles.primaryBtn} to="/thesis">
                Ganzes Projekt ansehen
              </Link>
            </div>
          </div>
          <Link to="/thesis" style={{ display: 'block' }}>
            <img
              src={img}
              alt="Der LIMO-PRO-Roboter fährt zwischen den Tischen, ein Würfel im Greifer des myCobot 280"
              loading="lazy"
              style={{
                width: '100%',
                borderRadius: '12px',
                border: '1px solid var(--line)',
                display: 'block',
              }}
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

function ExperienceSection() {
  return (
    <section id="experience" className={styles.sectionAlt}>
      <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <SectionHeader pill="Erfahrung" title="Berufs- und Praxiserfahrung" />

        <div className={styles.card} style={{ marginBottom: '24px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '16px',
            }}
          >
            <div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 500, color: 'var(--ink-1)', margin: 0 }}>
                Praxissemester (Pflichtpraktikum)
              </h3>
              <div style={{ fontSize: '1.1rem', color: 'var(--clay)', fontWeight: 500, marginTop: '2px' }}>
                NanoSen GmbH, Chemnitz
              </div>
            </div>
            <span style={muted}>Sep. 2025 – Jan. 2026 · Vollzeit</span>
          </div>

          <p style={{ ...text, marginBottom: '12px' }}>
            NanoSen entwickelt kraftmessende Einlegesohlen für den medizinischen Einsatz. Ich habe die
            experimentellen Python-Skripte des Teams zu einer modularen Desktop-Anwendung (Version 1.6)
            ausgebaut, die die Sensordaten live anzeigt.
          </p>
          <ul style={{ ...text, paddingLeft: '20px', marginBottom: '20px' }}>
            <li>GUI in Tkinter mit eingebetteten Matplotlib-Plots.</li>
            <li>
              Live-2D-Druck-Heatmap (Gaußsche RBF-Interpolation mit SciPy) und eine 3D-Mesh-Ansicht
              (Delaunay-Triangulation).
            </li>
            <li>
              Daten von ESP32-S3-Boards (Seeed XIAO) über Seriell/UART oder WLAN, mit I2C zwischen
              den Boards; Abtastung mit 30 Hz, Bildschirmaktualisierung mit 10 Hz.
            </li>
            <li>Sensorkalibrierung mit einer logistischen Kurvenanpassung mit fünf Parametern (5PL).</li>
            <li>Einen Sohlen-Prototyp von Hand gebaut, einschließlich Sensorplatzierung und Löten.</li>
          </ul>
          <p style={{ ...muted, marginBottom: '16px' }}>
            Praktikumszeugnis: Aufgaben &quot;mit gutem Erfolg&quot; erledigt, selbstständig und termingerecht gearbeitet.
          </p>
          <Tags items={['Python', 'Tkinter', 'Matplotlib', 'SciPy', 'C / ESP-IDF', 'ESP32', 'I2C / UART']} />
          <div style={{ marginTop: '20px' }}>
            <Link className={styles.primaryBtn} to="/nanosen">
              Ganzes Projekt ansehen
            </Link>
          </div>
        </div>

        <div className={styles.card}>
          <ul style={{ ...text, paddingLeft: '20px', margin: 0 }}>
            <li style={{ marginBottom: '8px' }}>
              <strong>Peer-Mentor</strong>, Otto Benecke Stiftung, seit Juli 2024.
            </li>
            <li style={{ marginBottom: '8px' }}>
              <strong>Studentenjob</strong>, Jobvalley Kleve, 2021 – 2024: Logistik, Produktion und
              Büroarbeit.
            </li>
            <li>
              <strong>Praktikum</strong>, Engineers for Manufacturing, Hama (Syrien), 2017, 4 Wochen:
              Fertigungsprozesse und Maschineninstandhaltung.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

function ProjectsSection() {
  const projects = [
    {
      title: 'WLAN-gesteuerter Roboter',
      desc: 'Raspberry-Pi-Roboter, gesteuert über eine Webseite mit Login. Python für GPIO und den Webserver.',
    },
    {
      title: 'Timer und Datenlogger (Hochschullabor)',
      desc: 'Mikrocontroller-Projekt mit 7-Segment-Anzeigen über I2C und einem Logger, der Messwerte speichert.',
    },
  ];

  return (
    <section id="projects" className={styles.section}>
      <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <SectionHeader
          pill="Projekte"
          title="Kleinere Hochschulprojekte"
          desc="Kurze Kurs- und Laborprojekte neben den beiden oben. Zu jedem erzähle ich gern mehr."
        />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
          {projects.map((p) => (
            <div key={p.title} className={styles.card} style={{ padding: '20px' }}>
              <div style={{ fontWeight: 500, color: 'var(--ink-1)', marginBottom: '6px' }}>{p.title}</div>
              <div style={muted}>{p.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SkillsSection() {
  const skillGroups = [
    { category: 'Programmierung', skills: ['Python', 'C / C++ (Mikrocontroller)', 'MATLAB', 'Bash'] },
    { category: 'Robotik', skills: ['ROS 2 Humble', 'Nav2', 'MoveIt 2', 'Gazebo', 'TF2', 'URDF'] },
    { category: 'Embedded & Werkzeuge', skills: ['ESP32', 'Raspberry Pi', 'I2C / SPI / UART', 'SolidWorks', 'Git', 'Linux'] },
    { category: 'Sprachen', skills: ['Arabisch (Muttersprache)', 'Englisch (C1)', 'Deutsch (B1)'] },
  ];

  return (
    <section id="skills" className={styles.sectionAlt}>
      <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <SectionHeader pill="Kenntnisse" title="Werkzeuge, die ich in Projekten genutzt habe" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          {skillGroups.map((group) => (
            <div key={group.category} className={styles.card} style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '1.05rem', color: 'var(--ink-1)', fontWeight: 500, marginBottom: '12px' }}>
                {group.category}
              </h3>
              <Tags items={group.skills} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section id="contact" className={styles.section}>
      <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <SectionHeader pill="Kontakt" title="Kontakt aufnehmen" desc="Wohnhaft in Kleve. Lebenslauf und Zeugnisse auf Anfrage." />
        <div className={styles.card} style={{ ...text }}>
          <div>
            E-Mail: <a href="mailto:omar.alobaid@hsrw.org">omar.alobaid@hsrw.org</a>
          </div>
          <div>
            GitHub: <a href="https://github.com/omaroped">github.com/omaroped</a>
          </div>
          <div>
            LinkedIn:{' '}
            <a href="https://www.linkedin.com/in/omar-alobaid-28270a185">linkedin.com/in/omar-alobaid-28270a185</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <Layout
      title="Robotik und eingebettete Systeme"
      description="Omar Alobaid: M.Sc.-Student in Automation, Robotics and Control an der TU Chemnitz. Praxissemester bei der NanoSen GmbH: drahtloser Sohlen-Prototyp, ESP32-Firmware in C, Python-App."
    >
      <HeroHeader />
      <main>
        <ThesisSection />
        <ExperienceSection />
        <ProjectsSection />
        <SkillsSection />
        <ContactSection />
      </main>
    </Layout>
  );
}
