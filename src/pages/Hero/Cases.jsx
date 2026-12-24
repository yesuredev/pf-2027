import useCases from "./useCases.js";
import styles from "./Cases.module.scss";

function Slot({ col, row, wide }) {
  return (
    <li
      aria-hidden="true"
      className={wide ? `${styles.empty} ${styles.wide}` : styles.empty}
      style={{ "--col": col, "--row": row }}
    />
  );
}

export default function Cases({ projects }) {
  const { section, list, active, grid, toggle, select } = useCases(projects.length);

  return (
    <section ref={section} className={styles.cases} aria-label="Cases"
      style={{ "--count": projects.length }} data-grid={grid || undefined}
      data-scroll-accelerate={grid ? undefined : ""}>
      <div className={styles.stage}>
        <div className={styles.frame}>
          <h2>
            Cases
            <span data-dot-target="" className={styles.marker} aria-hidden="true" />
          </h2>
          <button type="button" className={styles.toggle} onClick={toggle}>
            {grid ? "List" : "Grid"}
          </button>
          <ul ref={list} className={grid ? `${styles.cards} ${styles.grid}` : styles.cards}>
            {grid && <Slot col={0} row={110} wide />}
            {projects.map(({ title, src, cell }) => (
              <li key={src} data-case={src} hidden={grid && !cell}
                style={cell && { "--col": cell[0], "--row": cell[1] }}>
                <img src={new URL(`../../assets/images/hero/${src}.jpg`, import.meta.url).href}
                  alt={title} width="940" height="660" />
              </li>
            ))}
            {grid && <Slot col={4} row={410} />}
            {grid && <Slot col={4} row={602} />}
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
