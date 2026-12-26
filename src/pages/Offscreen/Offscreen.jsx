import { useLayoutEffect, useRef, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import s from "./Offscreen.module.scss";

const pages = ["Vinyl", "Squash", "Watercolor"];
const records = [
  {
    title: "The Volunteers",
    artist: "The Volunteers",
    id: "4AvTCepiyBgj75o8ldFp6M",
    cover: "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e022607acdeab22d0a679e4e62b",
  },
  {
    title: "Every letter I sent you.",
    artist: "Yerin Baek",
    id: "20hW2P3VSNJ1A7MwjIJ0Up",
    cover: "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02dbf9cd8fc6b41cfbe7c1d2fb",
  },
  {
    title: "tellusboutyourself",
    artist: "Yerin Baek",
    id: "5Cy3gR0zInwvK8DqKku5C0",
    cover: "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02da0fa94345744535face41e3",
  },
];
const paintings = [
  { title: "Summer in Seoul", description: "여름날의 서울 골목", image: "seoul" },
  { title: "Three Poppies", description: "유리병에 담긴 양귀비", image: "poppies" },
  { title: "Jeju, in Blue", description: "제주의 푸른 바다와 등대", image: "jeju" },
];

function Art({ image }) {
  return <span aria-hidden="true" className={s.art} data-image={image} />;
}

export function Offscreen({ page, children }) {
  const index = pages.findIndex((name) => name.toLowerCase() === page);
  const next = pages[(index + 1) % pages.length];

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [page]);

  return (
    <main className={s.offscreen} data-page={page}>
      <div className={s.masthead}>
        <span>Offscreen <sup>0{index + 1} / 03</sup></span>
        <nav aria-label="Offscreen">
          {pages.map((name) => (
            <NavLink key={name} to={`/offscreen/${name.toLowerCase()}`}>{name}</NavLink>
          ))}
        </nav>
      </div>
      {children}
      <nav className={s.next} aria-label="Next up">
        <Link to={`/offscreen/${next.toLowerCase()}`}>
          <small>Next up</small> {next} <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </main>
  );
}

export function Vinyl() {
  const [index, setIndex] = useState(0);
  const record = records[index];
  return (
    <Offscreen page="vinyl">
      <section className={s.collection}>
        <div className={s.heading}>
          <h1>Vinyl<span>.</span></h1>
          <p>On the shelf <i /> 12″ / 33⅓ RPM</p>
        </div>
        <figure className={s.album} aria-live="polite">
          <div className={s.sleeve} key={record.cover}>
            <div className={s.disc}><img src={record.cover} alt="" /></div>
            <img className={s.jacket} src={record.cover} alt={record.title} />
          </div>
          <figcaption><span>Side A — 0{index + 1}</span> {record.artist} / {record.title}</figcaption>
        </figure>
        <div className={s.catalog}>
          <ol>
            {records.map(({ title, artist }, i) => (
              <li key={title}>
                <button type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>
                  <small>0{i + 1}</small><span>{title}</span><small>{artist}</small>
                </button>
              </li>
            ))}
          </ol>
          <iframe
            className={s.player}
            key={record.id}
            title={`Spotify — ${record.artist} / ${record.title}`}
            src={`https://open.spotify.com/embed/album/${record.id}?theme=0`}
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
          />
          <a href={`https://open.spotify.com/album/${record.id}`} target="_blank" rel="noopener noreferrer">
            Open in Spotify ↗
          </a>
        </div>
      </section>
    </Offscreen>
  );
}

function GalleryControls({ index, turn }) {
  return (
    <div className={s.controls}>
      <button type="button" aria-label="이전 작품" onClick={() => turn(-1)}>←</button>
      <span>0{index + 1} <span>/</span> 0{paintings.length}</span>
      <button type="button" aria-label="다음 작품" onClick={() => turn(1)}>→</button>
    </div>
  );
}

export function Watercolor() {
  const dialog = useRef(null);
  const touch = useRef(null);
  const [index, setIndex] = useState(0);
  const current = paintings[index];

  function turn(step) {
    setIndex((i) => (i + step + paintings.length) % paintings.length);
  }

  function swipe(event) {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) turn(dx < 0 ? 1 : -1);
  }

  return (
    <Offscreen page="watercolor">
      <section
        className={s.gallery}
        aria-label="수채화 전시"
        data-work={current.image}
        onTouchStart={(event) => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
        onTouchEnd={swipe}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") turn(-1);
          if (event.key === "ArrowRight") turn(1);
        }}
      >
        <header className={s.exhibition}>
          <p>Studies on paper</p>
          <h1>Water<em>color.</em></h1>
        </header>
        <figure className={s.exhibit}>
          <button type="button" className={s.frame} aria-haspopup="dialog"
            aria-label={`${current.title} 확대 감상`} onClick={() => dialog.current.showModal()}>
            <Art key={current.image} image={current.image} />
          </button>
          <figcaption aria-live="polite" aria-atomic="true">
            <small>No. 0{index + 1}</small>
            <strong>{current.title}</strong>
            <span>{current.description}</span>
            <small>Watercolor study · Digital mockup</small>
          </figcaption>
        </figure>
        <GalleryControls index={index} turn={turn} />
        <dialog className={s.viewer} ref={dialog} aria-label="수채화 확대 감상"
          onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }}>
          <button type="button" aria-label="닫기" onClick={() => dialog.current.close()}>×</button>
          <figure>
            <Art image={current.image} key={current.image} />
            <figcaption aria-live="polite">{current.title}</figcaption>
          </figure>
          <GalleryControls index={index} turn={turn} />
        </dialog>
      </section>
    </Offscreen>
  );
}
