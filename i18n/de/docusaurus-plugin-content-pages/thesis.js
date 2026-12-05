import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import HeroSlideshow from '@site/src/components/HeroSlideshow';
import PipelineScrolly from '@site/src/components/PipelineScrolly';
import Key from '@site/src/components/Key';
import StackChart from '@site/src/components/StackChart';
import styles from '@site/src/pages/index.module.css';

// German copy of src/pages/thesis.js. Every number is the same as on the English
// page, which takes them from the submitted thesis (chapters 5 and 6), the
// evaluation files and the calibration register. Nothing is estimated.
// The three-cube photos taken by hand after the last mission are deliberately
// NOT used here: only robot results are shown. Keep both pages in step.

// One mission in order; captions shortened from the figures further down.
const heroSlides = [
  {
    src: '/img/thesis/pick-full-view.jpg',
    alt: 'Der Roboter am Aufnahmetisch, der Arm greift nach unten zu einem Würfel',
    caption: 'Kettenfahrwerk, 6-DoF-Arm, Tiefenkamera und Rechner, alles an Bord',
  },
  {
    src: '/img/thesis/pick-centred.jpg',
    alt: 'Der Greifer geschlossen um einen Würfel am Aufnahmetisch',
    caption: 'Der Würfel sitzt mittig zwischen den Fingern',
  },
  {
    src: '/img/thesis/carry.jpg',
    alt: 'Der Roboter fährt mit eingeklapptem Arm zwischen den Tischen',
    caption: 'Arm eingeklappt, der Würfel wird zum Ablagetisch gebracht',
  },
  {
    src: '/img/thesis/table-b-two-cubes.jpg',
    alt: 'Der Arm schwebt über dem Ablagetisch, bevor er einen Würfel loslässt',
    caption: 'Die Schwebepose, in der die Ausrichtung geprüft wird, bevor sich die Finger öffnen',
  },
  {
    src: '/img/thesis/place-cube2.jpg',
    alt: 'Der Arm setzt den zweiten Würfel auf den ersten auf dem Ablagetisch',
    caption: 'Der zweite Würfel wird auf den ersten gesetzt, etwa 1 mm hinter der Mitte',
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
  const url = useBaseUrl(`/img/thesis/${src}`);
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
            background: 'var(--paper-raised)',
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
            <p className={styles.eyebrow}>B.Sc.-Arbeit · Hochschule Rhein-Waal, Kleve · Abschluss 2026</p>
            <h1 className={styles.heroTitle}>Ein mobiler Roboter, der selbstständig Würfel stapelt</h1>
            <p className={styles.heroSubtitle}>
              Eine kleine Kettenbasis mit einem 280&nbsp;mm-Arm fährt zu einem Tisch, findet mit ihrer Tiefenkamera
              einen Würfel, greift ihn, bringt ihn zu einem zweiten Tisch und stapelt ihn &mdash; dreimal, ohne
              menschlichen Eingriff. Ich habe die ganze Pipeline in <Key>ROS&nbsp;2</Key> gebaut, in <Key>Gazebo</Key> ausgewertet, dann
              auf den echten Roboter übertragen und gemessen, was die Simulation falsch hatte.
            </p>
            <div className={styles.heroActions}>
              <a className={styles.primaryBtn} href="#pipeline">
                So funktioniert es
              </a>
              <a className={styles.secondaryBtn} href="#results">
                Ergebnisse
              </a>
              <Link className={styles.secondaryBtn} to="/">
                Zurück zum Portfolio
              </Link>
            </div>
          </div>
          <HeroSlideshow slides={heroSlides} ratio="4 / 5" maxWidth="440px" />
        </div>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>20 / 20</div>
            <div className={styles.statLabel}>Simulationsläufe, die alle drei Würfel gestapelt haben, mit der wahren Pose</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>8,5 mm</div>
            <div className={styles.statLabel}>größter Versatz eines Würfels zum darunterliegenden, über diese 20 Läufe</div>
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

function Task() {
  return (
    <Block id="task" pill="Die Aufgabe" title="Drei Würfel, zwei Tische, keine Hilfe">
      <div style={grid2}>
        <div className={styles.card}>
          <p style={{ ...text, marginTop: 0 }}>
            Der Roboter ist eine AgileX-LIMO-PRO-Kettenbasis mit einem sechsachsigen myCobot-280-Arm, einer
            Orbbec-DaBai-Tiefenkamera und einem Laserscanner, alles auf einem NVIDIA Jetson Orin Nano. Er startet in
            einer bekannten Karte mit drei Würfeln auf einem Tisch und nichts auf dem anderen.
          </p>
          <p style={text}>
            Eine Mission heißt: zum Aufnahmetisch fahren, einen Würfel finden, ihn greifen, zum Ablagetisch fahren,
            den Würfel absetzen &mdash; dann noch zweimal, jedes Mal auf den letzten Würfel. Drei Würfel mit je
            24,7&nbsp;mm, gestapelt auf einem 130&nbsp;mm hohen Tisch.
          </p>
          <p style={{ ...text, marginBottom: '20px' }}>
            Ziel der Arbeit war nicht der Stapel selbst. Es ging darum, die Pipeline aus getrennten, messbaren
            Stufen zu bauen, herauszufinden, wie viel Fehler jede Stufe hinzufügt, und dann zu sehen, wie viel
            davon den Wechsel von der Simulation zum echten Roboter übersteht.
          </p>
          <Tags items={['ROS 2 Humble', 'Nav2', 'MoveIt 2', 'Gazebo Classic', 'OpenCV', 'AprilTag', 'TF2', 'URDF / SRDF', 'Python']} />
        </div>
        <Figure
          src="pick-full-view.jpg"
          alt="Der Roboter am Aufnahmetisch, der Arm greift nach unten zu einem Würfel"
          caption="Die ganze Maschine: Kettenfahrwerk, 6-DoF-Arm, Tiefenkamera und Rechner, alles an Bord"
        />
      </div>
      <DemoVideo />
    </Block>
  );
}

function DemoVideo() {
  const src = useBaseUrl('/img/thesis/limo-demo.mp4');
  const poster = useBaseUrl('/img/thesis/limo-demo-poster.jpg');
  return (
    <figure id="video" style={{ margin: '40px auto 0', maxWidth: '360px' }}>
      <video
        src={src}
        poster={poster}
        controls
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        style={{
          width: '100%',
          borderRadius: '12px',
          border: '1px solid var(--line)',
          background: 'var(--paper-raised)',
          display: 'block',
        }}
      />
      <figcaption style={{ ...muted, marginTop: '8px', textAlign: 'center' }}>
        Der echte Roboter: Anfahrt in 4&times;, Greifen in Echtzeit, Fahrt in 6&times;, Ablegen in Echtzeit
      </figcaption>
    </figure>
  );
}

function Constraint() {
  return (
    <Block
      id="constraint"
      alt
      pill="Die Einschränkung"
      title="Kamera und Arm sehen nie dieselbe Stelle"
      desc="Eine Messung hat die Form der ganzen Pipeline bestimmt."
    >
      <div style={grid2}>
        <div className={styles.card}>
          <p style={{ ...text, marginTop: 0 }}>
            Die Tiefenkamera liefert nichts Brauchbares, was näher als etwa <strong>0,30&nbsp;m</strong> ist. Der
            Arm reicht, auf Greifhöhe gemessen, etwa <strong>0,24&nbsp;m</strong> vor die Basis. Diese beiden
            Bereiche überschneiden sich überhaupt nicht.
          </p>
          <p style={text}>
            Der Roboter kann den Würfel also nie sehen, während er ihn greift. Visual Servoing bis in den Griff, die
            naheliegende Lösung, ist auf dieser Maschine physikalisch unmöglich. Die Pipeline muss:
          </p>
          <ul style={{ ...text, paddingLeft: '20px', marginBottom: '20px' }}>
            <li>den Würfel aus der Ferne sehen und seine Position <strong>festhalten</strong>,</li>
            <li>die letzte Strecke <strong>blind</strong> fahren, nur mit Rad-Odometrie,</li>
            <li>und mit dem <strong>Laserscanner</strong> prüfen, wo sie tatsächlich angehalten hat.</li>
          </ul>
          <p style={{ ...muted, margin: 0 }}>
            Weil die Reichweite des Arms die Grenze setzt, erlaubt nur ein etwa 60&nbsp;mm breites Fenster an
            Haltepositionen überhaupt einen Griff &mdash; und dieses Fenster wird schmaler, je höher der Stapel wird.
          </p>
        </div>
        <Figure
          src="dock-gap.jpg"
          alt="Draufsicht: der Roboter steht gerade vor dem Tisch mit einem kleinen Spalt"
          caption="Angedockt: die Basis hält gerade zum Tisch, mit etwa 15&ndash;20 mm zwischen Stoßfänger und Tischkante"
        />
      </div>
    </Block>
  );
}

const STAGES = [
  {
    n: '1',
    title: 'Zur Station fahren',
    body:
      '**Nav2** bringt die Basis zu einem Wegpunkt vor dem Tisch. Das klappte jedes Mal, in der Simulation und am Roboter, aber oft mehr als 10° neben der Stationsausrichtung — für einen Griff bei Weitem nicht genau genug.',
  },
  {
    n: '2',
    title: 'Drehen, zentrieren, ausrichten',
    body:
      'Drei kurze Korrekturen nach Nav2 beheben das: auf die Stationsausrichtung drehen, seitlich versetzen, bis der Würfel mittig ist, dann die Basis mit dem **Laserscan** gerade zur Tischkante ausrichten. Im Haupt-Simulationsbatch blieb die Basis damit im Mittel weniger als 1° von der Stationsausrichtung entfernt.',
  },
  {
    n: '3',
    title: 'Den Würfel zweimal finden',
    body:
      'Ein **HSV-Farbfilter** plus das **Tiefenbild** liefern die Würfelpose. Die Messung aus der Ferne dient nur zum Näherfahren, weil der Entfernungsfehler der echten Kamera mit dem Abstand wächst; eine zweite Messung aus der Nähe legt den eigentlichen Griff fest.',
  },
  {
    n: '4',
    title: 'Blind andocken',
    body:
      'Die letzte Strecke läuft auf **Rad-Odometrie**, die Kamera ist außer Reichweite. Ein **Stoßfänger-Schutz** aus dem Laserscan stoppt die Basis, wenn etwas näher als 72 mm vor ihr ist — in der ersten Versuchsreihe löste er 4–6 mm vor dem Kontakt aus.',
  },
  {
    n: '5',
    title: 'Greifen und prüfen',
    body:
      'Ein Griff von oben, geplant mit **MoveIt 2**. Der Greifer hat keinen Kraftsensor, also wird der Griff über die **Motor-Rückmeldung** geprüft: 0 heißt, er hat ins Leere gegriffen, 37 heißt, er hält einen 24,7-mm-Würfel. Der Wert wird erst nach 50 mm Anheben gelesen, weil er zwischen 39 und 65 schwankt, solange sich die Finger noch setzen.',
  },
  {
    n: '6',
    title: 'Transportieren und am Tag andocken',
    body:
      'Der Arm klappt ein und die Basis fährt zum Ablagetisch, wo ein **AprilTag** an der Tischfront eine Andockpose liefert, die nicht davon abhängt, wie gut die Lokalisierung in der Karte ist.',
  },
  {
    n: '7',
    title: 'Schweben, dann ablegen',
    body:
      'Der Arm fährt zuerst in eine **Schwebepose** über dem Ziel, damit die Ausrichtung geprüft werden kann, bevor sich die Finger öffnen, senkt dann den Würfel auf den Stapel und lässt los.',
  },
];

function Pipeline() {
  return (
    <Block
      id="pipeline"
      pill="Pipeline"
      title="Sieben Stufen, jede messbar"
      desc="Bewusst als getrennte Stufen gebaut, damit sich der Fehler jeder einzelnen gegen die Ground Truth messen ließ."
    >
      <PipelineScrolly stages={STAGES} />

      <div style={{ ...grid2, marginBottom: '24px' }}>
        <Figure
          src="dock-table-a.jpg"
          alt="Draufsicht: der Roboter gerade vor dem Aufnahmetisch mit zwei Würfeln darauf"
          caption="Stufe 2: gerade vor dem Aufnahmetisch, bevor der Arm herunterkommt"
        />
        <Figure
          src="pick-centred.jpg"
          alt="Der Greifer geschlossen um einen Würfel am Aufnahmetisch"
          caption="Stufe 5: der Würfel sitzt mittig zwischen den Fingern"
        />
      </div>
      <div style={grid2}>
        <Figure
          src="carry.jpg"
          alt="Der Roboter fährt mit eingeklapptem Arm zwischen den Tischen"
          caption="Stufe 6: Arm eingeklappt, der Würfel wird zum Ablagetisch gebracht"
        />
        <Figure
          src="apriltag.jpg"
          alt="Der AprilTag an der Front des Ablagetischs, darauf gestapelte Würfel"
          caption="Der AprilTag am Ablagetisch, an dem der Roboter andockt"
        />
        <Figure
          src="table-b-two-cubes.jpg"
          alt="Der Arm schwebt über dem Ablagetisch, bevor er einen Würfel loslässt"
          caption="Stufe 7: die Schwebepose über dem Ziel, in der die Ausrichtung geprüft wird, bevor sich die Finger öffnen"
        />
      </div>
    </Block>
  );
}

const CALIBRATIONS = [
  ['Rad-Odometrie', 'Strecke um 5,26 % zu hoch gemeldet', 'Die Gummiketten erhöhen den Rollradius um etwa 4,7 mm gegenüber den nackten 90-mm-Rädern, von denen die Firmware ausgeht. Behoben mit einem Befehlsfaktor von 0,950.'],
  ['Chassislänge', 'Kollisionsmodell 28 mm zu lang', 'Der echte Stoßfänger sitzt bei 0,161 m, nicht bei 0,189 m. Die Korrektur vergrößerte das nutzbare Andockfenster von 18 mm auf 35 mm.'],
  ['Armhöhe', 'Etwa 8 mm Durchhang', 'Der Arm bleibt bei voller Streckung unter der befohlenen Höhe, daher bekommt jeder Höhenbefehl eine Kompensation von +8 mm.'],
  ['Greifer-Frame', 'Fingerspitzen 52,5 mm unter dem gemeldeten Frame', 'Der Treiber meldet den Handgelenkflansch, nicht die Finger. Alles danach lag daneben, bis das gemessen war.'],
  ['Kamerahalterung', 'Herstellerwert 0,180 m, gemessen 0,112 m', 'Gegen Klebeband in bekanntem Abstand kalibriert; der Restfehler wächst mit der Entfernung, daher zählen für den Griff nur Messungen aus der Nähe.'],
  ['Eigenkollision', 'Gelenk 2 klappte auf die Kamera', 'Kartesische Bewegungen haben keine Kollisionsprüfung, daher kam eine harte Grenze J2 > −85° dazu. Seitdem bleibt die Kamera frei.'],
  ['Nav2-Parameter', 'Herstellerdatei für ROS 2 Foxy geschrieben', 'Fünf inkompatible Änderungen zwischen den Versionen, und der Goal Checker fehlte ganz. Für Humble neu geschrieben und gegen die Live-Parameter geprüft.'],
];

function Calibration() {
  return (
    <Block
      id="calibration"
      alt
      pill="Von Sim zu Real"
      title="Was die Simulation falsch hatte"
      desc="Jeder dieser Punkte wurde gefunden, indem ich den echten Roboter mit Maßband und Messschieber vermessen habe, nicht durch Lesen von Code."
    >
      <div className={styles.card} style={{ padding: '8px', overflowX: 'auto', marginBottom: '24px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem', margin: 0 }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', color: 'var(--ink-1)', padding: '12px', whiteSpace: 'nowrap' }}>Was</th>
              <th style={{ textAlign: 'left', color: 'var(--ink-1)', padding: '12px' }}>Die Abweichung</th>
              <th style={{ textAlign: 'left', color: 'var(--ink-1)', padding: '12px' }}>Wie sie gefunden und behoben wurde</th>
            </tr>
          </thead>
          <tbody>
            {CALIBRATIONS.map(([what, gap, fix]) => (
              <tr key={what} style={{ borderTop: '1px solid var(--line)' }}>
                <td style={{ padding: '12px', color: 'var(--clay)', fontWeight: 500, verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                  {what}
                </td>
                <td style={{ padding: '12px', color: 'var(--ink-2)', verticalAlign: 'top' }}>{gap}</td>
                <td style={{ padding: '12px', color: 'var(--ink-3)', verticalAlign: 'top', lineHeight: '1.6' }}>{fix}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.card}>
        <h3 style={h3}>Eine Abweichung ging in die andere Richtung</h3>
        <p style={{ ...text, marginTop: 0, marginBottom: 0 }}>
          In Gazebo riss die Greif-Bedingung immer wieder, während die Basis fuhr, und Würfel fielen beim Transport.
          Am echten Roboter passierte das nie: die Rückmeldung blieb während der ganzen Fahrt bei 37. Der schlimmste
          Fehlerfall in der Simulation war also ein Artefakt des Simulators, kein Problem des Roboters &mdash;
          genau die Art von Erkenntnis, die man nur gewinnt, wenn man beides baut.
        </p>
      </div>
    </Block>
  );
}

const RESULTS = [
  ['Gazebo, wahre Pose aus dem Simulator', '20 von 20 Läufen', 'Wilson 84–100 %. Kein Würfel landete mehr als 8,5 mm neben dem darunterliegenden.'],
  ['Gazebo, AMCL und Rad-Odometrie', '9 von 10 Läufen', 'Wilson 60–98 %. Der eine Fehlschlag war ein Absturz des Simulationsprogramms, nicht der Pipeline.'],
  ['Echter Roboter, erste acht Starts', '4 von 8 Missionen', 'Wilson 22–78 %. Verlorene Würfel nach zu weit gezielten Griffen, gescheitertes Zentrieren und ein Stapel außer Reichweite.'],
  ['Echter Roboter, letzte zehn Missionen', '7 von 10 Missionen', 'Wilson 40–89 %, nach den Korrekturen. 28 der 30 Würfel wurden gestapelt, zwei davon nach einem Neustart.'],
];

function Results() {
  return (
    <Block
      id="results"
      pill="Ergebnisse"
      title="Was tatsächlich erreicht wurde"
      desc="Eine volle Mission zählt nur, wenn alle drei Würfel in einem einzigen Start ohne Hilfe gestapelt sind."
    >
      <div className={styles.card} style={{ padding: '8px', overflowX: 'auto', marginBottom: '24px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem', margin: 0 }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', color: 'var(--ink-1)', padding: '12px' }}>Aufbau</th>
              <th style={{ textAlign: 'left', color: 'var(--ink-1)', padding: '12px', whiteSpace: 'nowrap' }}>Volle Stapel</th>
              <th style={{ textAlign: 'left', color: 'var(--ink-1)', padding: '12px' }}>Anmerkungen</th>
            </tr>
          </thead>
          <tbody>
            {RESULTS.map(([setup, score, note]) => (
              <tr key={setup} style={{ borderTop: '1px solid var(--line)' }}>
                <td style={{ padding: '12px', color: 'var(--ink-2)', verticalAlign: 'top' }}>{setup}</td>
                <td style={{ padding: '12px', color: 'var(--clay)', fontWeight: 500, verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                  {score}
                </td>
                <td style={{ padding: '12px', color: 'var(--ink-3)', verticalAlign: 'top', lineHeight: '1.6' }}>{note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <StackChart />

      <div style={{ ...grid2, marginBottom: '24px' }}>
        <div className={styles.card}>
          <h3 style={h3}>Jeder versuchte Griff hielt</h3>
          <p style={{ ...text, marginTop: 0, marginBottom: 0 }}>
            60 von 60 in der Simulation und 50 von 50 am echten Roboter. Die Simulationszahl beweist weniger, als
            es aussieht, weil dort ein festes Gelenk den Würfel hält und er nicht in den Fingern rutschen kann
            &mdash; die 50 echten Griffe sind also die Zahl, die zählt.
          </p>
        </div>
        <Figure
          src="gripper-holding.jpg"
          alt="Der Greifer hält einen blauen Würfel"
          caption="Hält einen 24,7-mm-Würfel — bestätigt über die Motor-Rückmeldung, nicht über einen Sensor im Finger"
        />
      </div>

      <div style={grid2}>
        <Figure
          src="place-cube2.jpg"
          alt="Der Arm setzt den zweiten Würfel auf den ersten auf dem Ablagetisch"
          caption="Der zweite Würfel wird auf den ersten gesetzt, etwa 1 mm hinter der Mitte"
        />
        <Figure
          src="sim-stack.jpg"
          alt="Gazebo-Ansicht des Roboters vor dem Ablagetisch mit drei gestapelten Würfeln"
          caption="Dieselbe Aufgabe in Gazebo, mit allen drei Würfeln gestapelt"
        />
      </div>
    </Block>
  );
}

function Failures() {
  return (
    <Block
      id="failures"
      alt
      pill="Was schiefging"
      title="Die Fehlschläge und ihre Ursachen"
      desc="Jeder davon hat eine Mission gekostet, und jeder zeigt auf eine andere Stufe."
    >
      <div style={grid2}>
        <div className={styles.card}>
          <h3 style={h3}>Die Reichweite geht aus, wenn der Stapel wächst</h3>
          <p style={{ ...text, marginTop: 0, marginBottom: 0 }}>
            Weiter oben reicht der Arm nur etwa 0,22&nbsp;m. In zwei Missionen war ein unterer Würfel etwas zu weit
            hinten auf dem Tisch abgesetzt worden, wodurch die Stapelspitze außerhalb dieser Reichweite lag und die
            Mission endete. In vier anderen fuhr der Roboter einfach näher heran und setzte den Würfel ab.
          </p>
        </div>
        <div className={styles.card}>
          <h3 style={h3}>Tageslicht brachte den Farbfilter durcheinander</h3>
          <p style={{ ...text, marginTop: 0, marginBottom: 0 }}>
            Bei schwachem Licht bestand auch der dunkle Boden den HSV-Test, und der Detektor lieferte 33 Blobs,
            sodass der Roboter ständig das Ziel wechselte. Mit Licht an und einem strengeren Filter war die Erkennung
            sauber. Eine in der Simulation eingestellte Farbschwelle lässt sich nicht auf einen Raum mit Fenstern übertragen.
          </p>
        </div>
        <div className={styles.card}>
          <h3 style={h3}>Griffe, die zu weit zielten</h3>
          <p style={{ ...text, marginTop: 0, marginBottom: 0 }}>
            Anfangs wurden einige Würfel nahe ihrer hinteren Kante gegriffen, und zwei davon fielen nach dem Ablegen.
            Die Schwebeprüfung zeigte auf die Kamera; nachdem das Greifziel zum Roboter hin verschoben wurde, saßen
            die Finger bei jeder folgenden Prüfung innerhalb von 4&nbsp;mm um die Würfelmitte.
          </p>
        </div>
        <div className={styles.card}>
          <h3 style={h3}>Die Basis konnte sich nicht immer zentrieren</h3>
          <p style={{ ...text, marginTop: 0, marginBottom: 0 }}>
            Zweimal gab der Roboter vor dem Griff auf, weil ihm beim Zentrieren auf den Würfel die erlaubten
            Korrekturverschiebungen ausgingen. Das Anheben dieser Grenze behob es &mdash; eine Navigationseinstellung,
            die sich nur als Manipulationsfehler zeigte.
          </p>
        </div>
      </div>
    </Block>
  );
}

function Method() {
  return (
    <Block id="method" pill="Arbeitsweise" title="Jede Zahl aufschreiben, die ich noch nicht belegen konnte">
      <div style={grid2}>
        <div className={styles.card}>
          <p style={{ ...text, marginTop: 0 }}>
            Früh im Projekt stieß ich immer wieder auf Konstanten, die niemand, auch ich nicht, begründen konnte
            &mdash; eine von Hand eingestellte Schwelle, eine Reichweite aus einem Datenblatt, ein Kamera-Offset aus
            einer Herstellerdatei. Also begann ich ein Register: jeder Wert, von dem die Pipeline abhängt, woher er
            kommt, ob er gemessen oder angenommen ist, und der genaue Test, der ihn klären würde.
          </p>
          <p style={{ ...text, marginBottom: '20px' }}>
            Es hat echte Fehler gefunden. Eine Frame-Höhe war aus einer Kameramessung zurückgerechnet worden, die
            selbst verzerrt war, und lag 4&nbsp;mm daneben, bis sie direkt gemessen wurde. Zwei meiner eigenen
            Dokumente widersprachen sich, welcher Laserscanner auf dem Roboter war. Das Register ist der Grund, warum
            das Fehlermodell der Arbeit auf Messungen zurückgeht statt auf Vermutungen.
          </p>
          <Tags items={['Erst messen', 'Vergleich mit Ground Truth', 'Wilson-Konfidenzintervalle', 'Fehlerbudget', 'Ehrliche Berichte']} />
        </div>
        <Figure
          src="lab-overview.jpg"
          alt="Die Laborarena: zwei Tische auf einer abgeklebten Bodenfolie, der Roboter am hinteren Tisch"
          caption="Jeder Lauf wurde an den Klebemarken am Boden und den wahren Posen aus dem Simulator gemessen"
        />
      </div>
    </Block>
  );
}

function Takeaways() {
  return (
    <Block id="takeaways" alt pill="Erkenntnisse" title="Was ich mitgenommen habe">
      <div style={grid2}>
        <div className={styles.card}>
          <h3 style={h3}>Die wichtigste Lektion</h3>
          <p style={{ ...text, marginTop: 0, marginBottom: 0 }}>
            Eine Pipeline, die in der Simulation funktioniert, beweist nicht, dass sie am Roboter funktioniert.
            Mehrere Werte in meinem Simulationsmodell waren schlicht falsch, und die echten Sensoren hatten Fehler,
            die die Simulation gar nicht enthält. Die Simulation hätte mir diese nie zeigen können &mdash; ich habe
            sie nur gefunden, indem ich den echten Roboter Stufe für Stufe vermessen habe.
          </p>
        </div>
        <div className={styles.card}>
          <h3 style={h3}>Technisch</h3>
          <ul style={{ ...text, paddingLeft: '20px', margin: 0 }}>
            <li>Ein vollständiger <Key>ROS 2</Key>-Stack: <Key>Navigation</Key>, <Key>Wahrnehmung</Key>, <Key>Bewegungsplanung</Key> und die Verbindung dazwischen.</li>
            <li>Eine physikalische Grenze aus einem <Key>Datenblatt</Key> lesen und die Architektur danach ausrichten.</li>
            <li>Ein zweites, eigenes Programm für den echten Roboter schreiben, weil das Simulationsprogramm <Key>Ground Truth</Key> nutzte, die nur der Simulator hat.</li>
            <li>Ein Ergebnis von 7 aus 10 als 7 aus 10 berichten, mit seinem <Key>Konfidenzintervall</Key>.</li>
          </ul>
        </div>
      </div>
      <p style={{ ...muted, textAlign: 'center', marginTop: '32px', marginBottom: 0 }}>
        Der Code liegt in einem privaten Repository: er enthält Lehrmaterial der Hochschule und Herstellercode unter
        mehreren Lizenzen. Ich führe gern durch ihn.
      </p>
      <div style={{ textAlign: 'center', marginTop: '24px' }}>
        <Link className={styles.primaryBtn} to="/#contact">
          Kontakt aufnehmen
        </Link>
      </div>
    </Block>
  );
}

export default function Thesis() {
  return (
    <Layout
      title="Autonome mobile Manipulation"
      description="Bachelorarbeit: eine autonome Pick-and-Place- und Stapel-Pipeline auf einer AgileX-LIMO-PRO-Basis mit myCobot-280-Arm, gebaut in ROS 2, in Gazebo ausgewertet und auf den echten Roboter übertragen."
    >
      <Hero />
      <main>
        <Task />
        <Constraint />
        <Pipeline />
        <Calibration />
        <Results />
        <Failures />
        <Method />
        <Takeaways />
      </main>
    </Layout>
  );
}
