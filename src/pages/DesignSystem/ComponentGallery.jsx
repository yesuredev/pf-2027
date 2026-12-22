import { useRef, useState } from "react";
import styles from "./ComponentGallery.module.scss";

const components = [
  ["work", "프로젝트 카드", 367],
  ["contact", "Get in touch", 505],
  ["showroom", "쇼룸 카드", 391],
  ["feature", "Featured Works", 408],
  ["buttons", "버튼", 250],
  ["navigation", "섹션 내비게이션", 366],
].map(([file, label, height]) => ({
  height,
  label,
  thumbnail: new URL(`../../assets/images/design-system/${file}.png`, import.meta.url).href,
  detail: new URL(`../../assets/images/design-system/${file}-detail.png`, import.meta.url).href,
}));

export default function ComponentGallery() {
  const dialog = useRef(null);
  const [selected, setSelected] = useState(null);

  function openPreview(component) {
    setSelected(component);
    dialog.current.showModal();
  }

  return (
    <>
      <ul className={styles.gallery}>
        {components.map((component) => (
          <li key={component.label}>
            <button
              type="button"
              className={styles.preview}
              aria-label={`${component.label} 확대 보기`}
              aria-haspopup="dialog"
              onClick={() => openPreview(component)}
            >
              <img src={component.thumbnail} width="466" height={component.height} alt="" loading="lazy" />
              <span aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
                  <circle cx="20" cy="20" r="16" />
                  <path d="M32 32l12 12M13 20h14M20 13v14" />
                </svg>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className={styles.modal}
        aria-labelledby="preview-title"
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}
      >
        <div className={styles.panel}>
          <header>
            <strong id="preview-title">{selected?.label}</strong>
            <button type="button" aria-label="닫기" onClick={() => dialog.current.close()}>
              <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </header>
          {selected && <img src={selected.detail} alt={selected.label} />}
        </div>
      </dialog>
    </>
  );
}
