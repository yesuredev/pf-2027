import { useRef, useState } from "react";
import styles from "./GitActivity.module.scss";

const repo = "yesuredev/pf-2027";
const github = `https://github.com/${repo}`;
const seenKey = "pf-2027:git-activity-seen";
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

function GitIcon() {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <rect x="3.5" y="3.5" width="17" height="17" rx="1.8" transform="rotate(45 12 12)" />
      <path d="M8.5 3.5 17 12M12 7v10" fill="none" stroke="white" strokeWidth="1.6" />
      <g fill="white">
        <circle cx="12" cy="7" r="1.85" />
        <circle cx="17" cy="12" r="1.85" />
        <circle cx="12" cy="17" r="1.85" />
      </g>
    </svg>
  );
}

export default function GitActivity() {
  const [seen, setSeen] = useState(() => {
    try {
      return localStorage.getItem(seenKey) === "1";
    } catch {
      return false;
    }
  });
  const [commits, setCommits] = useState(null);
  const [failed, setFailed] = useState(false);
  const panelRef = useRef(null);
  const closeTimer = useRef(null);
  const feedRef = useRef(null);
  const refreshAt = useRef(0);

  function cancelClose() {
    clearTimeout(closeTimer.current);
  }

  function handleLeave(event) {
    const panel = panelRef.current;
    if (event.pointerType !== "mouse" || !panel.matches(":popover-open")) return;

    if (event.currentTarget === panel) {
      panel.hidePopover();
      return;
    }

    // 버튼에서 팝오버까지 대각선으로 이동할 시간을 준다.
    closeTimer.current = setTimeout(() => panelRef.current?.hidePopover(), 200);
  }

  async function loadCommits(event) {
    cancelClose();
    if (event.newState !== "open") return;
    if (!seen) {
      setSeen(true);
      try {
        localStorage.setItem(seenKey, "1");
      } catch {
        // 저장소가 차단된 경우 현재 페이지에서만 읽음 상태를 유지한다.
      }
    }
    feedRef.current.scrollTop = 0;
    if (Date.now() < refreshAt.current) return;

    refreshAt.current = Infinity;
    setFailed(false);
    try {
      const response = await fetch(`https://api.github.com/repos/${repo}/commits?per_page=10`, {
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error(response.status);
      const data = await response.json();
      setCommits(data.map(({ sha, commit }) => ({
        sha,
        title: commit.message.split("\n")[0],
        date: commit.committer.date,
      })));
      refreshAt.current = Date.now() + 5 * 60_000;
    } catch {
      setFailed(true);
      refreshAt.current = 0;
    }
  }

  return (
    <div className={styles.activity} onPointerEnter={cancelClose} onPointerLeave={handleLeave}>
      <button type="button" className={styles.trigger} popoverTarget="recent-commits"
        aria-label="JUHANLEE 최근 Git 커밋">
        <span className={styles.name} data-seen={seen || undefined}>JUHANLEE</span>
        <span className={styles.icon} data-cursor-text="View commits" aria-hidden="true">
          <GitIcon />
        </span>
      </button>
      <section ref={panelRef} id="recent-commits" popover="auto" onToggle={loadCommits}
        onPointerLeave={handleLeave}
        className={styles.panel} aria-label="Recent commits">
        <GitIcon />
        <div className={styles.heading}>
          <strong>Recent Commits</strong>
          <a href={`${github}/commits/main/`} target="_blank" rel="noreferrer">
            View on GitHub <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div ref={feedRef} className={styles.feed}>
          {failed && <p role="status">최근 커밋을 불러오지 못했어요.</p>}
          {!failed && !commits && <p role="status">Loading…</p>}
          {commits?.length === 0 && <p>아직 커밋이 없어요.</p>}
          {commits?.map(({ sha, title, date }) => (
            <a key={sha} className={styles.commit} href={`${github}/commit/${sha}`}
              target="_blank" rel="noreferrer">
              <span>{title}</span>
              <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
