import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Button from "../../components/common/Button.jsx";
import heroBackground from "../../assets/images/hero/hero-sec01-bg.png";
import styles from "./Hero.module.scss";
import featuredWorks from "./featured-works.json";

const { projects, companies } = featuredWorks;

function imageUrl(filename) {
  return new URL(`../../assets/images/hero/${filename}`, import.meta.url).href;
}

const slideInertia = 140; // ms, 높을수록 스크롤을 느리게 따라온다.
const textChangeThreshold = 0.8;
const sliceCount = 10;
const sliceWidth = 100 / sliceCount;

// s와 높이가 비슷한 소문자만 사용해 조각의 중심을 유지한다.
const introLetters = "acemnoruvwxz";
let introPlayed = false;

export default function Hero() {
  const featuredRef = useRef(null);
  const periodRef = useRef(null);
  const markerRef = useRef(null);
  const rolesMarkerRef = useRef(null);
  const processMarkerRef = useRef(null);
  const movingDotRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const project = projects[activeIndex];
  const company = companies[project.company];

  useEffect(() => {
    const featured = featuredRef.current;
    featured.style.setProperty("--project-count", projects.length);
    let frame = null;
    let lastTime = 0;
    let currentIndex = -1;

    function readPosition() {
      const { top, height } = featured.getBoundingClientRect();
      const distance = Math.max(
        1,
        height - document.documentElement.clientHeight,
      );
      return Math.min(1, Math.max(0, -top / distance)) * (projects.length - 1);
    }

    let target = readPosition();
    let position = target;

    function render() {
      featured.style.setProperty("--slide-position", String(position));
      // 회사와 Scope 카드만 노출 비율에 따라 교체한다.
      const index =
        position >= currentIndex
          ? Math.floor(position + (1 - textChangeThreshold))
          : Math.ceil(position - (1 - textChangeThreshold));
      if (index !== currentIndex) {
        currentIndex = index;
        setActiveIndex(index);
      }
    }

    function animate(now) {
      const elapsed = Math.max(0, now - lastTime);
      lastTime = now;
      position += (target - position) * (1 - Math.exp(-elapsed / slideInertia));
      if (Math.abs(target - position) < 0.0005) position = target;
      render();
      frame = position === target ? null : requestAnimationFrame(animate);
    }

    function syncProject() {
      target = readPosition();
      if (frame !== null || position === target) return;
      lastTime = performance.now();
      frame = requestAnimationFrame(animate);
    }

    render();
    window.addEventListener("scroll", syncProject, { passive: true });
    window.addEventListener("resize", syncProject);
    return () => {
      window.removeEventListener("scroll", syncProject);
      window.removeEventListener("resize", syncProject);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const heroRef = useRef(null);
  const letterRef = useRef(null);
  const slicesRef = useRef(null);
  const wholeRef = useRef(null);
  const bandRectRef = useRef(null);
  const lineOneRef = useRef(null);
  const lineTwoRef = useRef(null);
  const lineThreeRef = useRef(null);
  const refractionsRef = useRef([]);

  const id = useId().replace(/:/g, "");
  const letterId = `${id}-letter`;
  const noiseId = `${id}-noise`;
  const bandId = `${id}-band`;

  useLayoutEffect(() => {
    const letter = letterRef.current;
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const hero = heroRef.current;
    const slices = slicesRef.current;
    const whole = wholeRef.current;
    const refractions = refractionsRef.current.filter(Boolean);

    if (!letter || !section || !sticky || !hero || !slices || !whole) return undefined;

    const config = {
      initialDistortion: 0.38,
      assembleEnd: 0.4,
      triggerPoint: 0.48,
      inertia: 180,
      dockDuration: 1600,
      epsilon: 0.0005,
    };

    let targetProgress = 0;
    let smoothProgress = 0;
    let phase = "assemble";
    let dockTime = 0;
    let frameId = null;
    let lastTime = null;

    const animations = [];
    const motionColors = getComputedStyle(sticky);
    const startBackground = motionColors
      .getPropertyValue("--hero-start-background")
      .trim();
    const endBackground = motionColors
      .getPropertyValue("--hero-end-background")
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
        { backgroundColor: startBackground },
        { backgroundColor: endBackground },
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

    const markers = [
      periodRef.current,
      markerRef.current,
      rolesMarkerRef.current,
      processMarkerRef.current,
    ];
    const sections = markers.map((marker) => marker.closest("section"));
    const dot = movingDotRef.current;
    let dotFrame;
    let destination = 0;

    function syncDot() {
      const threshold = window.innerHeight * (1 - 0.3);
      const next = sections.findLastIndex(
        (section) => section.getBoundingClientRect().top <= threshold,
      );
      if (next < 0 || next === destination) return;

      // 이동 도중 방향을 바꿔도 현재 보이는 점에서 출발한다.
      cancelAnimationFrame(dotFrame);
      const previous = markers[destination];
      const direction = Math.sign(next - destination);
      const from = (dot.hidden ? previous : dot).getBoundingClientRect();
      previous.style.visibility = "hidden";
      destination = next;
      const target = markers[next];
      const startedAt = performance.now();
      dot.hidden = false;

      function fly(now) {
        const t = clamp((now - startedAt) / 700, 0, 1);
        if (t === 1) {
          dot.hidden = true;
          target.style.visibility = "visible";
          return;
        }

        const progress = t * t * (3 - 2 * t);
        const to = target.getBoundingClientRect();
        const size = lerp(from.width, to.width, progress);
        // 이동축에 수직으로 중간 지점에서만 거리의 4%만큼 휘어진다.
        const dx = to.left - from.left;
        const dy = to.top - from.top;
        const bend = direction * 0.04 * 4 * progress * (1 - progress);
        const x = lerp(from.left, to.left, progress) - dy * bend;
        const y = lerp(from.top, to.top, progress) + dx * bend;
        dot.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${size})`;
        dotFrame = requestAnimationFrame(fly);
      }

      fly(startedAt);
    }

    function update(now) {
      frameId = null;

      const deltaTime =
        lastTime === null ? 16.67 : Math.min(now - lastTime, 50);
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
        }
      } else {
        dockTime = Math.min(dockTime + deltaTime, config.dockDuration);
        renderDock(dockTime);

        if (dockTime === config.dockDuration) {
          // 인트로 스크롤 구간을 제거해도 다음 섹션의 화면 위치는 유지한다.
          const { top, height } = section.getBoundingClientRect();
          const distance = height - sticky.getBoundingClientRect().height;
          const sectionStart = window.scrollY + top;
          section.dataset.docked = "true";
          window.scrollTo({
            top: sectionStart + Math.max(0, -top - distance),
            behavior: "instant",
          });
          window.addEventListener("scroll", syncDot, { passive: true });
          window.addEventListener("resize", syncDot);
          syncDot();
        }
      }

      const isAssembling =
        phase === "assemble" &&
        Math.abs(targetProgress - smoothProgress) >= config.epsilon;
      const isDocking = phase === "dock" && dockTime < config.dockDuration;

      if (isAssembling || isDocking) {
        frameId = requestAnimationFrame(update);
      } else {
        lastTime = null;
      }
    }

    function showS() {
      letter.textContent = "s";
      hero.setAttribute("filter", `url(#${noiseId})`);
    }

    function playIntro() {
      const pool = [...introLetters];
      let nextChange = 0;
      let splitStart;

      sticky.style.setProperty("--photo-opacity", "0");
      assemble(config.assembleEnd);

      function tick(now) {
        if (splitStart === undefined) {
          if (getProgress() > 0 || (pool.length === introLetters.length - 10 && now >= nextChange)) {
            showS();
            splitStart = now + 180;
          } else if (now >= nextChange) {
            const index = Math.floor(Math.random() * pool.length);
            letter.textContent = pool.splice(index, 1)[0];
            nextChange = now + 55 + (introLetters.length - pool.length) * 8;
          }
        }

        if (now >= splitStart) {
          const t = Math.min((now - splitStart) / 500, 1);
          // 스크롤 조립 동작을 반대로 재생해 온전한 s를 분리한다.
          const split = (1 - Math.cos(Math.PI * t)) / 2;
          sticky.style.setProperty("--photo-opacity", split);
          assemble(config.assembleEnd * (1 - split));
          if (t === 1) {
            introPlayed = true;
            phase = "assemble";
            frameId = null;
            requestUpdate();
            return;
          }
        }
        frameId = requestAnimationFrame(tick);
      }

      phase = "intro";
      tick(performance.now());
    }

    function requestUpdate() {
      if (phase !== "assemble") return;
      targetProgress = Math.max(targetProgress, getProgress());

      if (frameId === null) {
        frameId = requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    targetProgress = getProgress();
    smoothProgress = targetProgress;
    renderDock(0);
    if (!introPlayed && window.scrollY <= 0) {
      playIntro();
    } else {
      showS();
      assemble(smoothProgress);
      requestUpdate();
    }

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);

      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }

      sticky.style.removeProperty("--photo-opacity");
      window.removeEventListener("scroll", syncDot);
      window.removeEventListener("resize", syncDot);
      cancelAnimationFrame(dotFrame);
      hero.removeAttribute("filter");
      delete section.dataset.docked;
      animations.forEach((animation) => animation.cancel());
    };
  }, [noiseId]);

  return (
    <main>
      {/* Section 01 */}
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
              {/* 1600px 기준 SVG 1단위가 확대된 S에서 6px이므로 1.5px 입자는 주파수 4 */}
              <filter
                id={noiseId}
                filterUnits="userSpaceOnUse"
                x="0" y="0" width="100" height="160"
                colorInterpolationFilters="sRGB"
              >
                <feTurbulence type="fractalNoise" baseFrequency="4" numOctaves="1" />
                <feComponentTransfer result="grain">
                  {/* 알파 분포의 하위 약 30%를 비우고 나머지는 농도에 따라 표시 */}
                  <feFuncA type="linear" slope="4" intercept="-1.75" />
                </feComponentTransfer>
                <feFlood floodColor="black" floodOpacity="0.18" />
                <feComposite in2="grain" operator="in" />
                <feComposite in2="SourceGraphic" operator="atop" />
              </filter>

              <text
                ref={letterRef}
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
              <circle ref={periodRef} cx="1049" cy="384" r="12" />
            </g>

            <g className={styles.heroMark} ref={heroRef}>
              <svg
                width="100"
                height="160"
                viewBox="0 0 100 160"
                overflow="visible"
              >
                <g ref={slicesRef} display="none">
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

                <g ref={wholeRef}>
                  <use href={`#${letterId}`} />
                </g>
              </svg>
            </g>
          </svg>
        </div>
      </section>
      {/* Section 01 */}

      <span ref={movingDotRef} className={styles.movingDot} aria-hidden="true" hidden />

      {/* Section 02 */}
      <section className={styles.featured} ref={featuredRef}>
        <div className={styles.titleWrap}>
          <span className={styles.label}>
            <span ref={markerRef} className={styles.marker} aria-hidden="true" />
            {featuredWorks.label}
          </span>
          <div className={styles.titleStrip}>
            {projects.map(({ title, description, href }, index) => (
              <div className={styles.titleItem} key={title}>
                <div className={styles.titleTxt}>
                  <h2>{title}</h2>
                  <p>
                    {description[0]} <br />
                    {description[1]}
                  </p>
                </div>
                <Button
                  className={styles.titleBtn}
                  href={href}
                  tabIndex={index === activeIndex ? 0 : -1}
                >
                  {featuredWorks.cta}
                </Button>
              </div>
            ))}
          </div>
        </div>
        <div className={styles.thumbsWrap}>
          <div className={styles.thumbsCard}>
            <div className={styles.cardCorp}>
              <span
                className={styles.logo}
                aria-hidden="true"
                ref={(node) => {
                  node?.style.setProperty(
                    "--logo",
                    `url("${imageUrl(company.logo)}")`,
                  );
                }}
              />
              <h4>{company.name}</h4>
              <p>
                {project.team[0]} <br />
                {project.team[1]}
              </p>
            </div>
            <div className={styles.cardScope}>
              <h4>{featuredWorks.scopeLabel}</h4>
              <ul>
                {project.scope.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
          <ul className={styles.thumbsSlider}>
            {projects.map(({ src, title, alt, cursorText }, index) => (
              <li
                key={src}
                data-cursor-text={cursorText}
                ref={(node) => {
                  node?.style.setProperty("--index", index);
                }}
              >
                <img src={imageUrl(src)} alt={alt ?? title} />
              </li>
            ))}
          </ul>
        </div>
      </section>
      {/* Section 02 */}

      {/* Section 03 */}
      <section className={styles.roles}>
        <div className={styles.rolesStage}>
          <h2>
            <span ref={rolesMarkerRef} className={styles.marker} aria-hidden="true" />
            From ui development to
            <br />
            design engineering
          </h2>
          <div className={styles.rolesWrap}>
            <dl>
              <dt>UI Developer.</dt>
              <dd>
                <img src={imageUrl("hero-sec01-thumb-01.png")} alt="" />
              </dd>
              <dd className={styles.roleDescription}>
                <p>
                  Ahnlab <br />
                  Cybersecurity
                </p>
              </dd>
            </dl>

            <dl>
              <dt>UX Engineer.</dt>
              <dd className={styles.roleDescription}>
                <p>
                  Cheil
                  <br />
                  Pengtai
                </p>
              </dd>
              <dd>
                <img src={imageUrl("hero-sec01-thumb-02.png")} alt="" />
              </dd>
            </dl>

            <dl>
              <dt>Design Engineer.</dt>
              <dd>
                <img src={imageUrl("hero-sec01-thumb-03.png")} alt="" />
              </dd>
              <dd className={styles.roleDescription}>
                <p>
                  ildong
                  <br />
                  e-commerce
                </p>
              </dd>
            </dl>
          </div>
        </div>
      </section>
      {/* Section 03 */}

      {/* Section 04 */}
      <section className={styles.process}>
        <div className={styles.processStage}>
          <h2>
            <span ref={processMarkerRef} className={styles.marker} aria-hidden="true" />
            How it works
          </h2>
          <ol>
            <li>
              <h4>Send Brief</h4>
              <span aria-hidden="true">✍️</span>
              <p>
                Send us a complete brief along with documents & requirements to
                estimate the project & get started.
              </p>
            </li>
            <li>
              <h4>Stay in touch</h4>
              <p>
                Review preliminary results and leave your feedback for us to
                continue or make corrections.
              </p>
            </li>
            <li>
              <h4>Approve</h4>
              <p>
                Approve the draft version of the services you like and want us
                to deliver.
              </p>
            </li>
            <li>
              <h4>Get results</h4>
              <p>
                Receive the perfect quality of your services on time & leave us
                a review if you like.
              </p>
            </li>
          </ol>
        </div>
      </section>
      {/* Section 04 */}
    </main>
  );
}
