import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import HeroSlideshow from '@site/src/components/HeroSlideshow';
import InsoleLive from '@site/src/components/InsoleLive';
import Key from '@site/src/components/Key';
import More from '@site/src/components/More';
import PageNav from '@site/src/components/PageNav';
import styles from '@site/src/pages/index.module.css';

// German copy of src/pages/nanosen.js. Same facts as the English page, which is
// backed by the internship report, the app documentation and the firmware
// source. No company code is shown. Keep both pages in step.

// Hardware first, then the app; captions match the figures further down.
const heroSlides = [
  {
    src: '/img/nanosen/insole-sensors.jpg',
    alt: 'Einlegesohle mit Kraftsensoren',
    caption: 'Einlegesohle mit den Kraftsensoren',
  },
  {
    src: '/img/nanosen/insole-wiring.jpg',
    alt: 'Handgelötete Verdrahtung der Sohle',
    caption: 'Handgelötete Verdrahtung',
  },
  {
    src: '/img/nanosen/prototype-wireless.jpg',
    alt: 'Drahtloser Prototyp mit ESP32 und LiPo-Akku',
    caption: 'Drahtloser Prototyp: ESP32 und LiPo-Akku',
  },
  {
    src: '/img/nanosen/app-heatmap.jpg',
    alt: '2D-Druck-Heatmap der Sohle',
    caption: 'Die App: 2D-Druck-Heatmap',
  },
  {
    src: '/img/nanosen/app-3d-mesh.jpg',
    alt: '3D-Verformungsansicht der Sohle',
    caption: 'Die App: 3D-Verformungsansicht',
  },
];

const text = { color: 'var(--ink-2)', lineHeight: '1.7', fontSize: '1rem' };
const muted = { color: 'var(--ink-3)', fontSize: '0.92rem' };
const h3 = { fontSize: '1.25rem', fontWeight: 500, color: 'var(--ink-1)', margin: '0 0 12px' };
const grid2 = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: '24px',
  alignItems: 'start',
};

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

function Figure({ src, alt, caption }) {
  const url = useBaseUrl(`/img/nanosen/${src}`);
  return (
    <figure style={{ margin: 0 }}>
      <a href={url} target="_blank" rel="noopener noreferrer">
        <img
          src={url}
          alt={alt}
          loading="lazy"
          style={{
            width: '100%',
            borderRadius: '12px',
            border: '1px solid var(--line)',
            background: '#fff',
            display: 'block',
          }}
        />
      </a>
      <figcaption style={{ ...muted, marginTop: '8px', textAlign: 'center' }}>{caption}</figcaption>
    </figure>
  );
}

function Block({ id, alt, pill, title, desc, children }) {
  return (
    <section id={id} className={alt ? styles.sectionAlt : styles.section}>
      <div className="container" style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <SectionHeader pill={pill} title={title} desc={desc} />
        {children}
      </div>
    </section>
  );
}

function Hero() {
  return (
    <header className={styles.heroBanner} style={{ minHeight: '60vh' }}>
      <div className={styles.heroContent}>
        <div className={styles.heroSplit}>
          <div>
            <p className={styles.eyebrow}>Praxissemester · NanoSen GmbH, Chemnitz · Sep. 2025 – Jan. 2026</p>
            <h1 className={styles.heroTitle}>Smarte Einlegesohle: vom Sensor bis zum Bildschirm</h1>
            <p className={styles.heroSubtitle}>
              NanoSen baut kraftmessende Einlegesohlen für den medizinischen Einsatz. Fünf Monate lang habe ich an
              der ganzen Kette gearbeitet: ein handgebauter drahtloser Prototyp, <Key>ESP32-Firmware in C</Key> und eine{' '}
              <Key>Python-Desktop-App</Key>, die den Fußdruck live in 2D und 3D zeigt.
            </p>
            <div className={styles.heroActions}>
              <a className={styles.primaryBtn} href="#hardware">
                Zur Hardware
              </a>
              <a className={styles.secondaryBtn} href="#app">
                Zur App
              </a>
              <Link className={styles.secondaryBtn} to="/#experience">
                Zurück zum Portfolio
              </Link>
            </div>
          </div>
          <InsoleLive />
        </div>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>10× schnellere Heatmap</div>
            <div className={styles.statLabel}>von etwa 50 ms auf etwa 5 ms pro Bild mit NumPy</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>Unter 50 ms</div>
            <div className={styles.statLabel}>Reaktion auf Klicks nach dem Profiling, vorher 100–200 ms</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>3 Ebenen</div>
            <div className={styles.statLabel}>Hardware, C-Firmware und Python-App, alles selbst umgesetzt</div>
          </div>
        </div>
        <div style={{ maxWidth: '760px', margin: '3rem auto 0' }}>
          <HeroSlideshow slides={heroSlides} ratio="16 / 10" />
        </div>
      </div>
    </header>
  );
}

function Overview() {
  return (
    <Block id="overview" pill="Überblick" title="Wie das System zusammenspielt">
      <div style={grid2}>
        <div className={styles.card}>
          <p style={{ ...text, marginTop: 0 }}>
            Sohlensensoren &rarr; Sensorplatine von NanoSen &rarr; <Key>I2C</Key> &rarr; <Key>ESP32</Key> &rarr; USB oder WLAN &rarr;
            meine App, die live zeigt, wo der Fuß drückt.
          </p>
          <p style={{ ...text, marginBottom: '20px' }}>
            Zu Beginn hatte das Team eine Reihe einzelner Testskripte. Ich habe daraus eine <Key>modulare</Key>{' '}
            Anwendung (Version 1.6) gemacht, als Release mit Dokumentation verpackt.
          </p>
          <Tags items={['Systementwurf', 'Embedded', 'Datenpipeline', 'Desktop-App']} />
        </div>
        <Figure
          src="system-overview.jpg"
          alt="Blockdiagramm: Sohlensensoren, NanoSen-Platine, ESP32, PC-Anwendung"
          caption="Systemüberblick: Sensoren → Sensorplatine → ESP32 → PC"
        />
      </div>
    </Block>
  );
}

function Hardware() {
  return (
    <Block
      id="hardware"
      alt
      pill="Hardware"
      title="Den Prototyp von Hand bauen"
      desc="Sensorplatzierung, Verdrahtung und Löten, danach mit Akku drahtlos gemacht."
    >
      <div style={{ ...grid2, marginBottom: '32px' }}>
        <Figure src="insole-sensors.jpg" alt="Einlegesohle mit Kraftsensoren" caption="Einlegesohle mit den Kraftsensoren" />
        <Figure src="insole-placement.jpg" alt="Planung der Sensorpositionen auf der Sohle" caption="Planung, wohin jeder Sensor kommt" />
        <Figure src="insole-wiring.jpg" alt="Handgelötete Verdrahtung der Sohle" caption="Handgelötete Verdrahtung" />
        <Figure src="prototype-wireless.jpg" alt="Drahtloser Prototyp mit ESP32 und LiPo-Akku" caption="Drahtloser Prototyp: ESP32 und LiPo-Akku" />
      </div>
      <div className={styles.card}>
        <h3 style={h3}>Den passenden Mikrocontroller finden</h3>
        <p style={{ ...text, marginTop: 0 }}>
          Zwei Boards gingen verloren vor der endgültigen Wahl, einem Seeed XIAO ESP32 mit LiPo-Akku. Lektion:{' '}
          <Key>Logikpegel</Key> und <Key>Versorgungsspannungen</Key> prüfen, bevor man etwas anschließt.
        </p>
        <More>
        <ul style={{ paddingLeft: '20px' }}>
          <li>
            <strong>ESP8266, Versuch 1 und 2:</strong> ein Board ging durch einen Kurzschluss verloren, das
            nächste durch einen Spannungskonflikt zwischen 5 V und 3,3 V. Lektion: <Key>Logikpegel</Key> und{' '}
            <Key>Versorgungsspannungen</Key> prüfen, bevor man etwas anschließt.
          </li>
          <li>
            <strong>Arduino Mega mit einem ESP8266:</strong> funktionierte nur teilweise.
          </li>
          <li>
            <strong>Seeed XIAO ESP32:</strong> die endgültige Wahl. Klein, mit Hardware-I2C-Peripherie und
            WLAN auf einem Chip, betrieben mit einem LiPo-Akku.
          </li>
        </ul>
        </More>
        <Tags items={['Löten', 'Prototypenbau', 'Hardware-Fehlersuche', 'Spannung und Logikpegel', 'LiPo-Akku']} />
      </div>
    </Block>
  );
}

function Firmware() {
  return (
    <Block
      id="firmware"
      pill="Firmware in C"
      title="ESP32-Firmware mit ESP-IDF"
      desc="In C auf Espressifs eigenem Framework geschrieben, nicht auf der Arduino-Schicht, um einen zuverlässigen Hardware-I2C-Slave zu bekommen."
    >
      <div style={grid2}>
        <div className={styles.card}>
          <h3 style={h3}>Was die Firmware macht</h3>
          <ul style={{ ...text, paddingLeft: '20px', margin: 0 }}>
            <li>
              Läuft als <strong>I2C-Slave an Adresse 0x42</strong>. Die NanoSen-Sensorplatine ist der Master
              und schickt jeden neuen Satz Messwerte.
            </li>
            <li>
              Öffnet einen eigenen <strong>WLAN-Access-Point</strong> und betreibt einen <strong>TCP-Server</strong>{' '}
              (lwIP-Sockets), der die Daten an bis zu vier Clients gleichzeitig streamt.
            </li>
            <li>
              Gibt dieselben Daten gleichzeitig über <strong>USB-Seriell</strong> aus, sodass Kabel und Funk
              parallel genutzt werden können.
            </li>
            <li>
              Aufgebaut auf <strong>FreeRTOS</strong>-Tasks, mit einem Mutex, der die gemeinsame Client-Liste schützt.
            </li>
          </ul>
        </div>
        <div className={styles.card}>
          <h3 style={h3}>Warum ESP-IDF</h3>
          <p style={{ ...text, marginTop: 0 }}>
            Die Sensorplatine spricht I2C als Master, also muss der ESP32 als Slave zuhören. Mit dem <Key>ESP-IDF</Key>-Treiber
            direkt hatte ich Kontrolle über Hardware-Peripherie, Puffer und Timing, die den ersten Versuchen
            fehlte.
          </p>
          <Tags items={['C', 'ESP-IDF', 'FreeRTOS', 'I2C-Slave', 'WLAN-AP', 'TCP / lwIP', 'UART']} />
        </div>
      </div>
    </Block>
  );
}

function Architecture() {
  return (
    <Block
      id="architecture"
      alt
      pill="Softwaredesign"
      title="Eine saubere, modulare Python-App"
      desc="Von losen Skripten zu einer ereignisgesteuerten Anwendung mit getrennten Diensten."
    >
      <div style={grid2}>
        <Figure
          src="software-architecture.jpg"
          alt="Softwarearchitektur-Diagramm der NanoSen-Anwendung"
          caption="Softwarearchitektur"
        />
        <div className={styles.card}>
          <ul style={{ ...text, paddingLeft: '20px', marginTop: 0, marginBottom: '20px' }}>
            <li>
              Getrennte Dienste für jede Aufgabe: serielles Gerät, WLAN, Kalibrierung, Datenpuffer und Export.
            </li>
            <li>
              Ein <Key>Hintergrund-Thread</Key> liest die eingehenden Daten und gibt sie über Callbacks weiter; die GUI
              wird sicher im Haupt-Thread aktualisiert.
            </li>
            <li>Ein <Key>Ringpuffer</Key> fester Größe pro Sensor hält den Speicherverbrauch bei langen Aufnahmen konstant.</li>
            <li>Seriell und WLAN können gleichzeitig laufen.</li>
            <li>Datenexport für spätere Auswertung.</li>
          </ul>
          <Tags items={['Python', 'Tkinter', 'Matplotlib', 'NumPy', 'PySerial', 'Threading', 'Ereignisgesteuertes Design']} />
        </div>
      </div>
    </Block>
  );
}

function App() {
  return (
    <Block
      id="app"
      pill="Die App"
      title="Den Druck live sehen"
      desc="Vier Ansichten, jede beantwortet eine andere Frage für den Nutzer."
    >
      <div style={{ ...grid2, marginBottom: '32px' }}>
        <div className={styles.card}>
          <h3 style={h3}>Editor für die Sensoranordnung</h3>
          <p style={{ ...text, marginTop: 0, marginBottom: 0 }}>
            Jeden Sensor an seinen echten Platz auf der Sohle ziehen und die Anordnung als JSON speichern.
          </p>
          <More>
            <p>
              Mit Rückgängig und Wiederholen. Der Sohlenumriss wird aus der Transparenz des Bildes gewonnen, sodass
              jede Sohlenform geladen werden kann.
            </p>
          </More>
        </div>
        <Figure src="app-sensor-layout.jpg" alt="Editor für die Sensoranordnung in der App" caption="Editor für die Sensoranordnung" />

        <div className={styles.card}>
          <h3 style={h3}>Kraft über die Zeit</h3>
          <p style={{ ...text, marginTop: 0, marginBottom: 0 }}>
            Live-Linienplots für jeden Sensor, mit Matplotlib in das Tkinter-Fenster eingebettet, sodass sich
            Laständerungen in Echtzeit verfolgen lassen.
          </p>
        </div>
        <Figure src="app-force-time.jpg" alt="Live-Plots der Kraft über die Zeit" caption="Live-Plots der Kraft über die Zeit" />
      </div>

      <div style={{ ...grid2, marginBottom: '32px' }}>
        <div className={styles.card}>
          <h3 style={h3}>2D-Druck-Heatmap</h3>
          <p style={{ ...text, marginTop: 0 }}>
            Die wenigen Sensorpunkte werden mit <Key>Gaußscher Radialbasisfunktions-Interpolation (RBF)</Key> auf einem
            220 × 220-Raster zu einer glatten Druckkarte verteilt, zugeschnitten auf die Sohlenform.
          </p>
          <p style={{ ...text, marginBottom: 0 }}>
            Neu geschrieben als <Key>vektorisiertes NumPy</Key>: von etwa 50 ms auf etwa 5 ms pro Bild.
          </p>
        </div>
        <Figure src="app-heatmap.jpg" alt="2D-Druck-Heatmap der Sohle" caption="2D-Druck-Heatmap" />

        <div className={styles.card}>
          <h3 style={h3}>3D-Ansicht</h3>
          <p style={{ ...text, marginTop: 0, marginBottom: 0 }}>
            Die Belastung des Fußes als 3D-Fläche, die sich in Echtzeit bewegt, auf Basis einer <Key>Delaunay-Triangulation</Key> der Sohle.
          </p>
          <More>
            <p>
              Dreiecke außerhalb der Sohlenform werden herausgefiltert. Jeder Sensor drückt die Fläche dann mit
              einer Gaußform nach unten.
            </p>
          </More>
        </div>
        <Figure src="app-3d-mesh.jpg" alt="3D-Verformungsansicht der Sohle" caption="3D-Verformungsansicht" />
      </div>

      <Tags items={['SciPy', 'NumPy-Vektorisierung', 'RBF-Interpolation', 'Delaunay-Triangulation', 'mplot3d', 'Datenvisualisierung']} />
    </Block>
  );
}

function Calibration() {
  return (
    <Block
      id="calibration"
      alt
      pill="Kalibrierung"
      title="Von Rohwerten zu echter Kraft"
      desc="Sensoren liefern Rohzahlen; die Kalibrierung macht daraus Kraft."
    >
      <div style={grid2}>
        <div className={styles.card}>
          <ul style={{ ...text, paddingLeft: '20px', marginTop: 0, marginBottom: '20px' }}>
            <li>
              Kurvenanpassung mit <Key>logistischem Modell mit fünf Parametern (5PL)</Key> in <Key>SciPy</Key>, ein Modell, das
              oft für Sensoren genutzt wird, deren Antwort bei hoher Last abflacht.
            </li>
          </ul>
          <More>
            <ul style={{ paddingLeft: '20px' }}>
              <li>Ausreißer werden vorher mit der <Key>mittleren absoluten Abweichung vom Median (MAD)</Key> entfernt.</li>
              <li>
                Die Anpassung startet von mehreren Anfangsschätzungen mit begrenzten Parametern und weicht auf ein
                Polynom aus, wenn die 5PL-Anpassung nicht konvergiert.
              </li>
            </ul>
          </More>
          <Tags items={['Kurvenanpassung', 'SciPy optimize', 'Robuste Statistik', 'Sensorkalibrierung']} />
        </div>
        <Figure src="app-calibration.jpg" alt="An Sensordaten angepasste Kalibrierkurve" caption="Kalibrierkurve" />
      </div>
    </Block>
  );
}

function Performance() {
  return (
    <Block id="performance" pill="Performance" title="Damit es sich sofort anfühlt">
      <div className={styles.card}>
        <p style={{ ...text, marginTop: 0 }}>
          Ich habe gemessen, bevor ich etwas geändert habe. <Key>Profiling mit cProfile</Key> zeigte, wo die Zeit
          blieb, und die Korrekturen waren gezielt:
        </p>
        <ul style={{ ...text, paddingLeft: '20px', marginBottom: '20px' }}>
          <li>Heatmap-Mathematik mit NumPy vektorisiert: etwa 10× schneller pro Bild.</li>
          <li>Reaktion auf Klicks von 100–200 ms auf unter 50 ms.</li>
          <li>Etwa 40 % weniger CPU-Last, mit einer Aktualisierungsrate, die sich der Last anpasst.</li>
          <li>Daten mit 30 Hz abgetastet, Bildschirm mit 10 Hz neu gezeichnet, sodass die App auf einem normalen Laptop flüssig bleibt.</li>
        </ul>
        <Tags items={['Profiling', 'cProfile', 'Optimierung', 'Echtzeit-UI']} />
      </div>
    </Block>
  );
}

function Learned() {
  return (
    <Block id="learned" alt pill="Erkenntnisse" title="Was ich mitgenommen habe">
      <div style={grid2}>
        <div className={styles.card}>
          <h3 style={h3}>Technisch</h3>
          <ul style={{ ...text, paddingLeft: '20px', margin: 0 }}>
            <li>Hardware, Embedded-C und Python in einem Projekt verbinden.</li>
            <li>Spannungen und Logikpegel vor dem Verdrahten prüfen.</li>
            <li>Erst die Performance messen, dann optimieren.</li>
            <li>Code so strukturieren, dass andere ihn pflegen können.</li>
          </ul>
        </div>
        <div className={styles.card}>
          <h3 style={h3}>Arbeitsweise</h3>
          <ul style={{ ...text, paddingLeft: '20px', margin: 0 }}>
            <li>Einen gescheiterten Versuch zerlegen und die wahre Ursache finden.</li>
            <li>Selbstständig arbeiten und termingerecht liefern.</li>
            <li>Ein Release mit Dokumentation für das Team verpacken.</li>
          </ul>
          <p style={{ ...muted, marginTop: '16px', marginBottom: 0 }}>
            Praktikumszeugnis: Aufgaben &quot;mit gutem Erfolg&quot; erledigt.
          </p>
        </div>
      </div>
      <div style={{ textAlign: 'center', marginTop: '40px' }}>
        <Link className={styles.primaryBtn} to="/#contact">
          Kontakt aufnehmen
        </Link>
      </div>
    </Block>
  );
}

export default function NanoSen() {
  return (
    <Layout
      title="NanoSen smarte Einlegesohle"
      description="Praxissemester bei der NanoSen GmbH: handgebauter drahtloser Sohlen-Prototyp, ESP32-Firmware in C mit ESP-IDF und eine Python-App mit Live-2D-Heatmap und 3D-Ansicht."
    >
      <Hero />
      <PageNav
        label="Abschnitte dieser Seite"
        items={[
          { id: 'overview', text: 'Überblick' },
          { id: 'hardware', text: 'Hardware' },
          { id: 'firmware', text: 'Firmware' },
          { id: 'architecture', text: 'Softwaredesign' },
          { id: 'app', text: 'Die App' },
          { id: 'calibration', text: 'Kalibrierung' },
          { id: 'performance', text: 'Performance' },
          { id: 'learned', text: 'Erkenntnisse' },
        ]}
      />
      <main>
        <Overview />
        <Hardware />
        <Firmware />
        <Architecture />
        <App />
        <Calibration />
        <Performance />
        <Learned />
      </main>
    </Layout>
  );
}
