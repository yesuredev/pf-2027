import sample from "./sample.json" with { type: "json" };

export const { statuses, asec, groups } = sample;
export const { threats } = asec;
const hour = 3600000;
export const periods = [
  { label: "24 hours", hours: 24, bins: 24 },
  { label: "7 days", hours: 168, bins: 7 },
  { label: "30 days", hours: 720, bins: 30 },
];

function pick(items, random) {
  let value = random() * 100;
  return items.findIndex(item => (value -= item.weight) < 0);
}

function makeEvent(time, random) {
  const group = pick(groups, random);
  const device = groups[group].code + "-" + String(Math.floor(random() * 250) + 1).padStart(3, "0");
  return { time, group, device, threat: pick(threats, random), status: pick(statuses, random) };
}

// 같은 시간대 분포에서 재현 가능한 가상 로그를 생성한다. 최신 이벤트가 먼저 온다.
export function createFeed(now) {
  let seed = 2707;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const events = [];
  for (let i = 0; i < 720; i++) {
    const volume = sample.hourly[23 - i % 24];
    const count = i < 24 ? volume : Math.round(volume * (0.45 + random() * 1.2));
    for (let j = 0; j < count; j++) {
      events.push(makeEvent(now - Math.round((i + (j + random()) / count) * hour), random));
    }
  }
  return { events, now };
}

export function refreshFeed(feed, now) {
  const cutoff = now - 720 * hour;
  return { now, events: [makeEvent(now, Math.random), ...feed.events.filter(e => e.time > cutoff)] };
}

export function summarize({ events, now }, { period, group, threat, enabled }) {
  const { hours, bins } = periods[period];
  const binSize = hours * hour / bins;
  const start = now - hours * hour;
  const times = Array.from({ length: bins }, (_, i) => new Date(start + (i + 1) * binSize));
  const series = statuses.map(() => Array(bins).fill(0));
  const byThreat = threats.map(() => 0);
  const byGroup = groups.map(() => 0);
  const rows = [];

  for (const event of events) {
    if (event.time <= start) break;
    if (!enabled[event.status]) continue;
    const matchGroup = group === -1 || event.group === group;
    const matchThreat = threat === -1 || event.threat === threat;
    // 각 선택 차트는 다른 항목으로 바로 바꿀 수 있도록 자기 필터만 제외한다.
    if (matchGroup) byThreat[event.threat]++;
    if (matchThreat) byGroup[event.group]++;
    if (!matchGroup || !matchThreat) continue;
    const bin = bins - 1 - Math.floor((now - event.time) / binSize);
    series[event.status][bin]++;
    rows.push(event);
  }
  return { times, series, byGroup, byThreat, rows };
}
