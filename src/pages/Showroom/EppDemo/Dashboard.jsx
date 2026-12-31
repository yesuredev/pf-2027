import { useEffect, useId, useMemo, useState } from "react";
import { Breakdown, GroupBars, Trends } from "./Charts";
import { asec, createFeed, groups, periods, refreshFeed, statuses, summarize, threats } from "./events";
import styles from "./Dashboard.module.scss";

const icons = {
  activity: "M2 12h5l3-9 4 18 3-9h5",
  shield: "M12 2 3.5 5v6c0 5.8 5 9.3 8.5 11 3.5-1.7 8.5-5.2 8.5-11V5L12 2Zm-4 9.8 2.7 2.7L16 9",
  box: "m3 7 9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5m-9 5v10M7.5 4.5l9 5",
  time: "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 6v6l4 2",
  pause: "M9 5v14m6-14v14",
  play: "M6 4v16l13-8z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4",
  moon: "M21 14A9.4 9.4 0 0 1 10 3a9.4 9.4 0 1 0 11 11Z",
  group: "M2 4h20v13H2zM8 21h8m-4-4v4",
  down: "m6 9 6 6 6-6",
  back: "m15 5-7 7 7 7",
  next: "m9 5 7 7-7 7",
  search: "M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0Zm-2 5 6 6",
  check: "m5 12 4 4L19 6",
};
const dateTime = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
const format = n => n.toLocaleString("en-US");
const sum = data => data.reduce((total, value) => total + value, 0);
const allStatuses = statuses.map(() => true);

function Icon({ name }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  );
}

function Sparkline({ data }) {
  const id = useId();
  const max = Math.max(1, ...data);
  const points = data.map((v, i) => [i * 112 / (data.length - 1), 42 - 39 * v / max]);
  const line = points.reduce((d, [x, y], i) => {
    if (!i) return "M0 " + y;
    const [lastX, lastY] = points[i - 1];
    const mid = (lastX + x) / 2;
    return d + " C" + mid + " " + lastY + " " + mid + " " + y + " " + x + " " + y;
  }, "");
  return (
    <svg aria-hidden="true" viewBox="0 0 112 46" className={styles.spark}>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".3" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={line + "V46H0Z"} fill={`url(#${id})`} />
      <path d={line} stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  );
}

function Summary({ series }) {
  const total = series[0].map((_, i) => sum(series.map(row => row[i])));
  return (
    <div className={styles.metrics}>
      {[total, ...series].map((data, i) => (
        <div key={i} className={styles.metric}>
          <div><Icon name={["activity", "shield", "box", "time"][i]} />
            {i ? statuses[i - 1].name : "Total detections"}
          </div>
          <strong>{format(sum(data))}</strong>
          <Sparkline data={data} />
        </div>
      ))}
    </div>
  );
}

function RecentEvents({ rows }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const term = query.trim().toLowerCase();
  const matches = term ? rows.filter(e => [e.device, threats[e.threat].name, statuses[e.status].name]
    .some(text => text.toLowerCase().includes(term))) : rows;
  const size = 5;
  const pages = Math.ceil(matches.length / size);
  const current = Math.max(0, Math.min(page, pages - 1));
  return (
    <section className={styles.log}>
      <div className={styles.panelHead}>
        <h2>Recent events</h2>
        <label className={styles.search}>
          <Icon name="search" />
          <input type="search" aria-label="Search events" value={query} placeholder="Search events"
            onChange={e => { setQuery(e.target.value); setPage(0); }} />
        </label>
      </div>
      {pages ? (
        <>
          <table>
            <thead><tr><th>Time</th><th>Endpoint</th><th>Threat</th><th>Status</th></tr></thead>
            <tbody>
              {matches.slice(current * size, (current + 1) * size).map(e => (
                <tr key={e.time}>
                  <td><time title={new Date(e.time).toLocaleString()}>{dateTime.format(e.time)}</time></td>
                  <td>{e.device}</td>
                  <td><span className={styles.type} data-type={e.threat}>{threats[e.threat].name}</span></td>
                  <td><span className={styles.badge} data-status={e.status}>{statuses[e.status].name}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className={styles.paging}>
            <span>{current * size + 1}–{Math.min((current + 1) * size, matches.length)} of {format(matches.length)}</span>
            <button aria-label="Previous page" disabled={!current} onClick={() => setPage(current - 1)}><Icon name="back" /></button>
            <button aria-label="Next page" disabled={current + 1 >= pages} onClick={() => setPage(current + 1)}><Icon name="next" /></button>
          </div>
        </>
      ) : <p className={styles.empty}>No matching events</p>}
    </section>
  );
}

export default function Dashboard() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  const [live, setLive] = useState(true);
  const [feed, setFeed] = useState(() => createFeed(Date.now()));
  const [period, setPeriod] = useState(0);
  const [enabled, setEnabled] = useState(allStatuses);
  const [group, setGroup] = useState(-1);
  const [threat, setThreat] = useState(-1);
  const filtered = group !== -1 || threat !== -1 || enabled.includes(false);
  const { series, times, byThreat, byGroup, rows } = useMemo(
    () => summarize(feed, { period, enabled, group, threat }), [feed, period, enabled, group, threat]
  );
  const threatTotal = sum(byThreat);

  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      const now = Date.now();
      setFeed(previous => refreshFeed(previous, now));
    }, 10000);
    return () => clearInterval(timer);
  }, [live]);

  function selectThreat(index) {
    setThreat(index === threat ? -1 : index);
  }

  function resetFilters() {
    setEnabled(allStatuses);
    setGroup(-1);
    setThreat(-1);
  }

  return (
    <main className={styles.dashboard} data-theme={dark ? "dark" : "light"}>
      <title>AhnLab EPP · Live Demo</title>
      <div className={styles.top}>
        <div className={styles.bar}>
          <div className={styles.brand}>
            <svg width="33" height="36" viewBox="0 0 32 36" aria-hidden="true">
              <path fill="currentColor" d="M16 1 30 6v6L16 7 2 12V6zM2 15l14-5 14 5v4c0 7-8 13-14 16V16L8 19v2l5 3v8C7 28 2 24 2 18Z"/>
            </svg>
            AhnLab EPP
          </div>
          <span className={styles.demoTag}>Simulated data</span>
          <div className={styles.controls}>
            <time>{dateTime.format(feed.now)}</time>
            <button className={styles.live} aria-pressed={live} aria-label={live ? "Pause live updates" : "Resume live updates"}
              onClick={() => setLive(!live)}>
              {live ? "Live" : "Paused"}<Icon name={live ? "pause" : "play"} />
            </button>
            <button aria-label={dark ? "Light theme" : "Dark theme"} onClick={() => setDark(!dark)}>
              <Icon name={dark ? "sun" : "moon"} />
            </button>
          </div>
        </div>
      </div>
      <div className={styles.body}>
        <div className={styles.toolbar}>
          <h1>Security overview</h1>
          <div className={styles.filters}>
            <label className={styles.select}>
              <Icon name="group" />
              <select aria-label="Endpoint group" value={group} onChange={e => setGroup(Number(e.target.value))}>
                <option value="-1">All groups</option>
                {groups.map(({ name }, i) => <option key={name} value={i}>{name}</option>)}
              </select>
              <Icon name="down" />
            </label>
            <div className={styles.periods} role="group" aria-label="Time range">
              {periods.map(({ label }, i) => <button key={label} aria-pressed={period === i}
                onClick={() => setPeriod(i)}>{label}</button>)}
            </div>
          </div>
        </div>
        {filtered && (
          <div className={styles.applied}>
            {group !== -1 && <span>{groups[group].name}</span>}
            {threat !== -1 && <span>{threats[threat].name}</span>}
            {enabled.includes(false) && <span>{enabled.filter(Boolean).length} of 3 statuses</span>}
            <button onClick={resetFilters}>Reset filters</button>
          </div>
        )}
        <Summary series={series} />
        <div className={styles.charts}>
          <section className={styles.activity}>
            <div className={styles.panelHead}>
              <h2>Detection activity</h2>
              <div className={styles.legend}>
                {statuses.map(({ name }, i) => (
                  <button key={name} data-status={i} aria-pressed={enabled[i]}
                    onClick={() => setEnabled(enabled.map((on, j) => i === j ? !on : on))}>
                    <Icon name="check" />{name}
                  </button>
                ))}
              </div>
            </div>
            {rows.length ? <Trends times={times} series={series} enabled={enabled} /> :
              <div className={styles.empty}>No events for these filters<button onClick={resetFilters}>Show all events</button></div>}
          </section>
          <section className={styles.types}>
            <h2>Threat types</h2>
            {threatTotal ? (
              <div className={styles.breakdown}>
                <div className={styles.ring}>
                  <Breakdown values={byThreat} selected={threat} onSelect={selectThreat} />
                  <div><strong>{format(rows.length)}</strong>Events</div>
                </div>
                <div className={styles.typeList}>
                  <div className={styles.typeHead}>
                    <span>Type</span><span>Demo</span><span>ASEC</span>
                  </div>
                  {threats.map(({ name, weight }, i) => (
                    <button key={name} data-type={i} aria-pressed={threat === i} onClick={() => selectThreat(i)}>
                      <span className={styles.type}>{name}</span>
                      <b>{(byThreat[i] / threatTotal * 100).toFixed(1)}%</b>
                      <span>{weight.toFixed(1)}%</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : <p className={styles.empty}>No threats to display</p>}
            <p className={styles.source}>
              Simulated using malware proportions from{" "}
              <a href={asec.url} target="_blank" rel="noopener noreferrer">
                AhnLab ASEC · {asec.period} <span aria-hidden="true">↗</span>
              </a>
            </p>
          </section>
          <section className={styles.groups}>
            <h2>Detections by group</h2>
            {sum(byGroup) ? <GroupBars values={byGroup} selected={group}
              onSelect={i => setGroup(i === group ? -1 : i)} /> : <p className={styles.empty}>No groups to display</p>}
          </section>
          <RecentEvents key={[period, group, threat, ...enabled].join("-")} rows={rows} />
        </div>
        <div className={styles.note}>
          <span>Original UI · Kendo UI &amp; jQuery</span>
          <span>Demo recreation · React &amp; Apache ECharts</span>
        </div>
      </div>
    </main>
  );
}
