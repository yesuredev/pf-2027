import asset from "./asset";
import { useRef } from "react";
import visual from "../../assets/videos/designsystem/fluted-glass-flow-v3.mp4";
import useActiveSection from "./useActiveSection";
import ComponentGallery from "./ComponentGallery";
import ScrollIndicator from "../../components/interactions/ScrollIndicator";
import * as content from "./content";
import styles from "./DesignSystem.module.scss";

function Paragraphs({ items }) {
  return items.map((text) => <p key={text}>{text}</p>);
}

function Steps({ items }) {
  return (
    <ol className={styles.steps}>
      {items.map(([image, label], index) => (
        <li key={image}>
          <img src={asset(`${image}.svg`)} alt="" loading="lazy" />
          <span>0{index + 1}</span> {label}
        </li>
      ))}
    </ol>
  );
}

function Foundations() {
  return (
    <section id="foundations">
      <h2>Design Foundations</h2>
      <Steps items={[
        ["atoms", "Atoms / Tokens"],
        ["molecules", "Molecules"],
        ["organisms", "Organisms"],
        ["templates", "Templates"],
        ["pages", "Pages"],
      ]} />
      <Paragraphs items={content.foundations} />

      <h3>Color Ramp</h3>
      <div className={styles.ramps}>
        {content.ramps.map(({ name, token, colors }) => (
          <div key={name}>
            <h4>{name} ramp @{name}-100 through @{name}-900</h4>
            <dl data-ramp={token}>
              {colors.map(([step, hex]) => (
                <div key={step} data-step={step}>
                  <dt>{step}</dt>
                  <dd>{hex}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      <h3>Typography</h3>
      <dl className={styles.type}>
        {content.typeScale.map((name) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>Typography Portfolio</dd>
          </div>
        ))}
      </dl>
      <p>{content.typography}</p>

      <h3>Spacing Scale</h3>
      <dl className={styles.spacing}>
        {content.spacing.map(([name, size]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd style={{ "--size": size }}>{size}px</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Accessibility() {
  return (
    <section id="accessibility">
      <h2>Accessible by Design</h2>
      <p lang="en">{content.accessibility}</p>
      <ul className={styles.contrast}>
        {content.contrast.map(([label, light, dark]) => (
          <li key={label}>
            <h3>{label}</h3>
            <dl>
              {[light, dark].map((ratio, index) => (
                <div key={index}>
                  <dt><span aria-hidden="true">Aa</span>{index ? "Dark" : "Light"}</dt>
                  <dd>{ratio}</dd>
                  <dd>AA</dd>
                  <dd data-pass={parseFloat(ratio) >= 7}>AAA</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Theming() {
  return (
    <section id="theming">
      <h2>Dark Mode &amp; Theming</h2>
      <Paragraphs items={content.theming} />
      <img src={asset("theme.png")} alt="같은 히어로 화면에 라이트와 다크 테마를 적용한 비교" loading="lazy" />
      <table className={styles.mapping} aria-label="테마별 시맨틱 토큰">
        <thead>
          <tr><th scope="col">Token</th><th scope="col">Light mode</th><th scope="col">Dark mode</th></tr>
        </thead>
        <tbody>
          <tr><th scope="row">text/primary</th><td>#121C2D · slate/900</td><td>#F4F4F6 · slate/200</td></tr>
          <tr><th scope="row">background/primary</th><td>#F4F4F6 · slate/200</td><td>#121C2D · slate/900</td></tr>
        </tbody>
      </table>
    </section>
  );
}

export default function DesignSystem() {
  const body = useRef(null);
  const active = useActiveSection(body);

  return (
    <main className={styles.guide}>
      <ScrollIndicator className={styles.indicator} />
      <header className={styles.cover}>
        <h1>Official<br />Design Guide</h1>
        <a href="#background" aria-label="Background & Goal로 이동">
          <img src={asset("arrow.svg")} alt="" />
        </a>
        <p>One visual language.<br />From Figma to the browser.</p>
        <div>
          <img src={asset("design-engineer.svg")} alt="Design Engineer" />
          <span className={styles.film}>
            <video
              src={visual}
              autoPlay
              muted
              loop
              playsInline
              disablePictureInPicture
              disableRemotePlayback
              aria-hidden="true"
              onLoadedMetadata={({ currentTarget }) => {
                currentTarget.defaultPlaybackRate = 1.85;
                currentTarget.playbackRate = currentTarget.defaultPlaybackRate;
              }}
            />
          </span>
        </div>
      </header>

      <div className={styles.layout}>
        <nav aria-label="Design System 목차">
          <ul>
            {content.sections.map((label) => (
              <li key={label}>
                <a
                  href={`#${label.toLowerCase()}`}
                  aria-current={active === label.toLowerCase() ? "location" : undefined}
                >
                  <img src={asset(`${label.toLowerCase()}.svg`)} alt="" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div ref={body} className={styles.body}>
          <section id="background">
            <h2>Background &amp; Goal</h2>
            <Paragraphs items={content.background} />
          </section>

          <section id="strategy">
            <h2>Design Strategy</h2>
            <Steps items={[
              ["research", "Reference Research"],
              ["principles", "Define Principles"],
              ["system", "Build System"],
              ["ship", "Implement & Ship"],
            ]} />
            <Paragraphs items={content.strategy} />
            <ul className={styles.principles}>
              {content.principles.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>

          <Foundations />
          <Accessibility />
          <Theming />

          <section id="components">
            <h2>Design Components</h2>
            <ComponentGallery />
          </section>
        </div>
      </div>
    </main>
  );
}
