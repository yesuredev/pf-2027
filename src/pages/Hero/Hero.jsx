import { useEffect, useId, useRef } from "react";
import heroBackground from "../../assets/images/hero/hero-sec01-bg.png";
import styles from "./Hero.module.scss";

const sliceCount = 10;
const sliceWidth = 100 / sliceCount;

export default function Hero() {
  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const heroRef = useRef(null);
  const slicesRef = useRef(null);
  const wholeRef = useRef(null);
  const bandRectRef = useRef(null);
  const lineOneRef = useRef(null);
  const lineTwoRef = useRef(null);
  const lineThreeRef = useRef(null);
  const refractionsRef = useRef([]);

  const id = useId().replace(/:/g, "");
  const letterId = `${id}-letter`;
  const bandId = `${id}-band`;

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const hero = heroRef.current;
    const slices = slicesRef.current;
    const whole = wholeRef.current;
    const refractions = refractionsRef.current.filter(Boolean);

    if (!section || !sticky || !hero || !slices || !whole) return undefined;

    const config = {
      initialDistortion: 0.38,
      assembleEnd: 0.4,
      triggerPoint: 0.48,
      reversePoint: 0.4,
      inertia: 180,
      dockDuration: 1600,
      epsilon: 0.0005,
    };

    let targetProgress = 0;
    let smoothProgress = 0;
    let phase = "assemble";
    let dockTime = 0;
    let dockDirection = 1;
    let frameId = null;
    let lastTime = null;

    const animations = [];
    const motionColors = getComputedStyle(sticky);
    const startBackground = motionColors
      .getPropertyValue("--hero-start-background")
      .trim();
    const startColor = motionColors
      .getPropertyValue("--hero-start-color")
      .trim();
    const endBackground = motionColors
      .getPropertyValue("--hero-end-background")
      .trim();
    const endColor = motionColors
      .getPropertyValue("--hero-end-color")
      .trim();

    function clamp(value, min, max) {
      return Math.min(Math.max(value, min), max);
    }

    function lerp(start, end, amount) {
      return start + (end - start) * amount;
    }

    function getProgress() {
      const distance = section.offsetHeight - sticky.offsetHeight;
      const scrolled = -section.getBoundingClientRect().top;

      return clamp(scrolled / Math.max(distance, 1), 0, 1);
    }

    function createAnimation(element, keyframes, options) {
      const animation = element.animate(keyframes, {
        ...options,
        fill: "both",
      });

      animation.pause();
      animation.currentTime = 0;
      animations.push(animation);

      return animation;
    }

    createAnimation(
      hero,
      [
        { transform: "translate(350px, -125px) scale(4.2)" },
        { transform: "translate(953px, 271px) scale(1)" },
      ],
      {
        duration: config.dockDuration,
        easing: "cubic-bezier(.65, 0, .22, 1)",
      },
    );

    createAnimation(
      sticky,
      [
        { backgroundColor: startBackground, color: startColor },
        { backgroundColor: endBackground, color: endColor },
      ],
      { duration: 1200, easing: "ease" },
    );

    [
      { element: lineOneRef.current, delay: 250 },
      { element: lineTwoRef.current, delay: 400 },
      { element: lineThreeRef.current, delay: 550 },
    ].forEach(({ element, delay }) => {
      if (!element) return;

      createAnimation(
        element,
        [
          { opacity: 0, transform: "translateY(24px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: 900,
          delay,
          easing: "cubic-bezier(.22, 1, .36, 1)",
        },
      );
    });

    function renderDock(time) {
      animations.forEach((animation) => {
        animation.currentTime = time;
      });
    }

    function assemble(progress) {
      const amount = clamp(progress / config.assembleEnd, 0, 1);
      const scale = lerp(config.initialDistortion, 1, amount);

      refractions.forEach((refraction) => {
        refraction.setAttribute("transform", `scale(${scale} 1)`);
      });

      const complete = amount >= 1;
      slices.setAttribute("display", complete ? "none" : "inline");
      whole.setAttribute("display", complete ? "inline" : "none");
    }

    function update(now) {
      frameId = null;

      const deltaTime = lastTime === null ? 16.67 : Math.min(now - lastTime, 50);
      lastTime = now;

      if (phase === "assemble") {
        const damping = 1 - Math.exp(-deltaTime / config.inertia);

        smoothProgress = lerp(smoothProgress, targetProgress, damping);

        if (Math.abs(targetProgress - smoothProgress) < config.epsilon) {
          smoothProgress = targetProgress;
        }

        assemble(smoothProgress);

        if (
          targetProgress >= config.triggerPoint &&
          smoothProgress >= config.triggerPoint - config.epsilon
        ) {
          assemble(config.assembleEnd);
          phase = "dock";
          dockDirection = 1;
        }
      } else if (phase === "dock") {
        if (targetProgress < config.reversePoint) {
          dockDirection = -1;
        } else if (targetProgress >= config.triggerPoint) {
          dockDirection = 1;
        }

        dockTime = clamp(
          dockTime + deltaTime * dockDirection,
          0,
          config.dockDuration,
        );
        renderDock(dockTime);

        if (dockTime === 0 && dockDirection === -1) {
          phase = "assemble";
          smoothProgress = config.assembleEnd;
          assemble(smoothProgress);
        }
      }

      const isAssembling =
        phase === "assemble" &&
        Math.abs(targetProgress - smoothProgress) >= config.epsilon;
      const isPlayingForward =
        phase === "dock" &&
        dockDirection === 1 &&
        dockTime < config.dockDuration;
      const isPlayingReverse =
        phase === "dock" && dockDirection === -1 && dockTime > 0;

      if (isAssembling || isPlayingForward || isPlayingReverse) {
        frameId = requestAnimationFrame(update);
      } else {
        lastTime = null;
      }
    }

    function requestUpdate() {
      targetProgress = getProgress();

      if (frameId === null) {
        frameId = requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    targetProgress = getProgress();
    smoothProgress = targetProgress;
    renderDock(0);
    assemble(smoothProgress);
    requestUpdate();

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);

      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }

      animations.forEach((animation) => animation.cancel());
    };
  }, []);

  return (
    <main>
      <section className={styles.section} ref={sectionRef}>
        <div className={styles.sticky} ref={stickyRef}>
          <img
            className={styles.backgroundImage}
            src={heroBackground}
            alt=""
            aria-hidden="true"
          />
          <svg
            className={styles.artwork}
            viewBox="0 0 1120 480"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Read the culture before it shifts."
          >
            <defs>
              <text
                id={letterId}
                className={styles.sans}
                x="10"
                y="125"
                textLength="74"
                lengthAdjust="spacingAndGlyphs"
                fill="currentColor"
              >
                s
              </text>

              <clipPath id={bandId}>
                <rect
                  ref={bandRectRef}
                  x={-sliceWidth / 2 - 0.05}
                  y="-20"
                  width={sliceWidth + 0.1}
                  height="200"
                />
              </clipPath>
            </defs>

            <g className={styles.line} ref={lineOneRef}>
              <text
                className={styles.sans}
                x="60"
                y="183"
                textLength="590"
                lengthAdjust="spacingAndGlyphs"
              >
                Read the
              </text>
            </g>

            <g className={styles.line} ref={lineTwoRef}>
              <text
                className={styles.serif}
                x="198"
                y="293"
                textLength="540"
                lengthAdjust="spacingAndGlyphs"
              >
                culture
              </text>
            </g>

            <g className={styles.line} ref={lineThreeRef}>
              <text
                className={styles.sans}
                x="60"
                y="396"
                textLength="902"
                lengthAdjust="spacingAndGlyphs"
              >
                before it shift
              </text>
              <text className={styles.sans} x="1034" y="396">
                .
              </text>
            </g>

            <g className={styles.heroMark} ref={heroRef}>
              <svg
                width="100"
                height="160"
                viewBox="0 0 100 160"
                overflow="visible"
              >
                <g ref={slicesRef}>
                  {Array.from({ length: sliceCount }, (_, index) => {
                    const center = (index + 0.5) * sliceWidth;

                    return (
                      <g
                        key={index}
                        transform={`translate(${center} 0)`}
                        clipPath={`url(#${bandId})`}
                      >
                        <g
                          ref={(element) => {
                            refractionsRef.current[index] = element;
                          }}
                        >
                          <use href={`#${letterId}`} x={-center} />
                        </g>
                      </g>
                    );
                  })}
                </g>

                <g ref={wholeRef} display="none">
                  <use href={`#${letterId}`} />
                </g>
              </svg>
            </g>
          </svg>
        </div>
      </section>
    </main>
  );
}
