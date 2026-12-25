import useMagnetic from "../../hooks/useMagnetic.js";
import useCases from "./useCases.js";
import styles from "./Cases.module.scss";

const assets = import.meta.glob([
  "../../assets/images/hero/hero-sec02-*.webp",
  "../../assets/videos/hero/hero-sec02-*.webm",
], { eager: true, import: "default" });

export default function Cases({ projects }) {
  const cards = projects.flatMap(({ title, media }, projectIndex) =>
    media.map(file => ({ title, file, projectIndex }))
  );
  const { section, list, active, grid, toggle, select } = useCases(cards.length);
  const { targetRef, areaProps } = useMagnetic();

  return (
    <section ref={section} className={styles.cases} aria-label="Cases"
      style={{ "--count": cards.length }} data-grid={grid || undefined}
      data-scroll-accelerate={grid ? undefined : ""}>
      <div className={styles.stage}>
        <div className={styles.frame}>
          <div className={styles.toggle} {...areaProps}>
            <button ref={targetRef} type="button" onClick={toggle}
              data-cursor-text={grid ? "List view" : "Grid view"}>
              <span data-dot-target="" data-dot-threshold="0.3" className={styles.toggleMarker} aria-hidden="true" />
              {grid ? "List" : "Grid"}
            </button>
          </div>
          <h2>
            Cases
            <span data-dot-target="" data-dot-threshold="0.95" className={styles.marker} aria-hidden="true" />
          </h2>
          <ul ref={list} className={grid ? `${styles.cards} ${styles.grid}` : styles.cards}>
            {cards.map(({ title, file }, index) => (
              <li key={file} data-case={file} data-cursor-text={title}
                style={{ "--area": `slot${index + 1}` }}>
                {file.endsWith(".webm") ? (
                  <video src={assets[`../../assets/videos/hero/${file}`]}
                    autoPlay muted loop playsInline aria-label={title} />
                ) : (
                  <img src={assets[`../../assets/images/hero/${file}`]} alt={title} />
                )}
              </li>
            ))}
          </ul>
          {!grid && (
            <nav className={styles.index} aria-label="Cases">
              {projects.map(({ title }, index) => (
                <button key={title} type="button" aria-current={index === cards[active].projectIndex ? "true" : undefined}
                  onClick={() => select(cards.findIndex(card => card.projectIndex === index))}>
                  {title}
                </button>
              ))}
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
