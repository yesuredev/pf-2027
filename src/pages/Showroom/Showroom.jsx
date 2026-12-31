import { useEffect } from "react";
import { useHref } from "react-router-dom";
import useShowroomRail from "./useShowroomRail";
import Button from "../../components/common/Button";
import ScrollIndicator from "../../components/interactions/ScrollIndicator";
import figma from "../../assets/images/showroom/figma.svg";
import arrow from "../../assets/images/showroom/arrow.svg";
import projects from "./projects";
import styles from "./Showroom.module.scss";

function Project({ project, onFocus }) {
  const demoHref = useHref("/showroom/epp");
  const {
    slug, title, subtitle, caption, node, date = "2025", year = date,
    videoName = slug, playbackRate = 1,
    contribution = "50%", platform = "Web",
    role = "UI Structure · Responsive · Publishing · Front-end",
  } = project;

  return (
    <li className={styles.project} id={slug} onFocus={onFocus}>
      <div className={styles.card}>
        <div className={styles.content}>
          <h2>{title}<br />{subtitle}</h2>
          <div className={styles.preview}>
            <video
              src={new URL(`../../assets/videos/showroom/${videoName}.mp4`, import.meta.url).href}
              onLoadedMetadata={({ currentTarget }) => {
                currentTarget.playbackRate = playbackRate;
              }}
              preload="none"
              muted
              loop
              playsInline
              disablePictureInPicture
              aria-hidden="true"
            />
          </div>
        </div>
        <div className={styles.thumbs}>
          <h4>{caption} · {year}</h4>
          <div className={styles.image}>
            <img src={project.thumbnail ?? new URL(`../../assets/images/showroom/${slug}.png`, import.meta.url).href}
              loading="lazy" alt={project.label || title} />
            <Button className={styles.figmaButton} href={project.figmaUrl ?? `https://www.figma.com/design/MhdjKP05wgVmWAHIaJA4hU/SEXY-YAMA?node-id=${node}`}
              target="_blank" rel="noopener noreferrer" aria-label={`${project.label || title} – Open in Figma`}>
              <span className={styles.figmaLabel}>
                Open in <img src={figma} alt="Figma" /><img src={arrow} alt="" />
              </span>
            </Button>
          </div>
        </div>
      </div>
      <div className={styles.overview}>
        <h3>
          Overview
          {slug === "epp" && (
            <Button className={styles.demoButton} href={demoHref} target="_blank"
              rel="noopener noreferrer" aria-label="Live Demo (opens in a new tab)">
              Live Demo <span aria-hidden="true">↗</span>
            </Button>
          )}
        </h3>
        <dl><dt>Date</dt><dd>{date}</dd></dl>
        <dl><dt>Contribution</dt><dd>{contribution}</dd></dl>
        <dl><dt>Platform</dt><dd>{platform}</dd></dl>
        <dl><dt>Team</dt><dd>CPG T5</dd></dl>
        <dl className={styles.role}><dt>Role</dt><dd>{role}</dd></dl>
      </div>
    </li>
  );
}

export default function Showroom() {
  const { track, stage, rail, active, select } = useShowroomRail(projects.length);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          target.play().catch((error) => {
            if (error.name !== "AbortError") console.warn(error);
          });
        } else {
          target.pause();
        }
      }
    });
    rail.current.querySelectorAll("video").forEach(video => observer.observe(video));
    return () => observer.disconnect();
  }, [rail]);

  return (
    <main className={styles.showroom} ref={track}>
      <div className={styles.stage} ref={stage}>
        <ScrollIndicator trackRef={track} className={styles.slider} />
        <div className={styles.frame}>
          <div className={styles.viewport}>
            <ul className={styles.cards} ref={rail}>
              {projects.map((project, index) => (
                <Project key={project.slug} project={project} onFocus={() => { if (index !== active && stage.current.offsetHeight < track.current.offsetHeight) select(index); }} />
              ))}
            </ul>
          </div>
          <ul className={styles.nav}>
            {projects.map((project, index) => (
              <li key={project.slug}>
                <button type="button" aria-current={active === index ? "true" : undefined}
                  onClick={() => select(index)}>
                  {project.label || project.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
