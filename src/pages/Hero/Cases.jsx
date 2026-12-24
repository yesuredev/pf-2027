import useMagnetic from "../../hooks/useMagnetic.js";
import useCases from "./useCases.js";
import styles from "./Cases.module.scss";

function Slot({ area }) {
  return (
    <li
      aria-hidden="true"
      className={area === "wide" ? `${styles.empty} ${styles.wide}` : styles.empty}
      style={{ "--area": area }}
    />
  );
}

export default function Cases({ projects }) {
  const { section, list, active, grid, toggle, select } = useCases(projects.length);
  const { targetRef, areaProps } = useMagnetic();

  return (
    <section ref={section} className={styles.cases} aria-label="Cases"
      style={{ "--count": projects.length }} data-grid={grid || undefined}
      data-scroll-accelerate={grid ? undefined : ""}>
      <div className={styles.stage}>
        <div className={styles.frame}>
          <div className={styles.toggle} {...areaProps}>
            <button ref={targetRef} type="button" onClick={toggle}>
              <span data-dot-target="" data-dot-threshold="0.3" className={styles.toggleMarker} aria-hidden="true" />
              {grid ? "List" : "Grid"}
            </button>
          </div>
          <h2>
            Cases
            <span data-dot-target="" data-dot-threshold="0.95" className={styles.marker} aria-hidden="true" />
          </h2>
          <ul ref={list} className={grid ? `${styles.cards} ${styles.grid}` : styles.cards}>
            {grid && <Slot area="wide" />}
            {projects.map(({ title, src, cell }) => (
              <li key={src} data-case={src} hidden={grid && !cell}
                style={{ "--area": cell }} data-area={cell}>
                <img src={new URL(`../../assets/images/hero/${src}.jpg`, import.meta.url).href}
                  alt={title} width="940" height="660" />
              </li>
            ))}
            {grid && <Slot area="middle" />}
            {grid && <Slot area="endSlot" />}
          </ul>
          {!grid && (
            <nav className={styles.index} aria-label="Cases">
              {projects.map(({ title, src }, index) => (
                <button key={src} type="button" aria-current={index === active ? "true" : undefined}
                  onClick={() => select(index)}>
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
