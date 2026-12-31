import { useLayoutEffect, useRef } from "react";
import { init, use as registerCharts, graphic } from "echarts/core";
import { LineChart, PieChart, BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { SVGRenderer } from "echarts/renderers";
import { groups, threats, statuses } from "./events";
import styles from "./Dashboard.module.scss";

registerCharts([LineChart, PieChart, BarChart, GridComponent, TooltipComponent, SVGRenderer]);

function Chart({ label, className, options, onSelect }) {
  const host = useRef(null);
  const instance = useRef(null);

  useLayoutEffect(() => {
    const chart = init(host.current, null, { renderer: "svg" });
    instance.current = chart;
    const observer = new ResizeObserver(() => {
      if (!chart.isDisposed()) chart.resize();
    });
    observer.observe(host.current);
    return () => {
      observer.disconnect();
      instance.current = null;
      chart.dispose();
    };
  }, []);

  useLayoutEffect(() => {
    const chart = instance.current;
    const style = getComputedStyle(host.current);
    const color = name => style.getPropertyValue("--" + name).trim();
    const fontFamily = style.fontFamily;
    const option = options(color);
    chart.setOption({
      animation: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      animationDuration: 420,
      animationDurationUpdate: 260,
      textStyle: { fontFamily, color: color("ink") },
      ...option,
      tooltip: {
        confine: true,
        backgroundColor: color("ink"),
        borderWidth: 0,
        padding: [9, 12],
        textStyle: { color: color("panel"), fontSize: 13, fontFamily },
        extraCssText: "border-radius: 10px; box-shadow: 0 5px 24px #0001;",
        ...option.tooltip,
      },
    }, { replaceMerge: ["series"] });
    if (!onSelect) return;
    const select = ({ dataIndex }) => onSelect(dataIndex);
    chart.on("click", "series", select);
    return () => {
      if (!chart.isDisposed()) chart.off("click", select);
    };
  }, [options, onSelect]);

  return <div ref={host} className={className} role="img" aria-label={label} />;
}

function fade(color, opacity) {
  return new graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: color + opacity },
    { offset: 1, color: color + "00" },
  ]);
}

export function Trends({ times, series, enabled }) {
  const hourly = times.length === 24;
  const labels = times.map(t => hourly
    ? t.toTimeString().slice(0, 5)
    : t.toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  return <Chart label="Event counts by status and time" className={styles.trends} options={color => ({
    grid: { left: 34, right: 22, bottom: 30, top: 15 },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "line", lineStyle: { color: color("muted"), type: "dashed" } },
    },
    xAxis: {
      type: "category", data: labels, boundaryGap: false,
      axisTick: { show: false }, axisLine: { show: false },
      axisLabel: { color: color("muted"), margin: 13, hideOverlap: true },
    },
    yAxis: {
      type: "value", minInterval: 1, splitNumber: 4,
      axisLabel: { color: color("muted"), margin: 10 },
      splitLine: { lineStyle: { color: color("rule"), type: "dashed" } },
    },
    series: series.flatMap((data, i) => {
      if (!enabled[i]) return [];
      const stroke = color("series-" + i);
      return [{
        id: statuses[i].name, name: statuses[i].name, type: "line", data, smooth: 0.32,
        showSymbol: false, symbol: "circle", symbolSize: 8,
        color: stroke, lineStyle: { width: 2.5 },
        areaStyle: { color: fade(stroke, i === 0 ? "38" : "1c") },
      }];
    }),
  })} />;
}

export function Breakdown({ values, selected, onSelect }) {
  return <Chart label="Events by threat type" className={styles.donut} onSelect={onSelect}
    options={color => ({
      tooltip: { formatter: "{b} · {c} ({d}%)" },
      series: [{
        type: "pie", radius: ["72%", "94%"], padAngle: 0.4, percentPrecision: 1,
        label: { show: false }, emphasis: { scaleSize: 4 },
        data: values.map((value, i) => ({
          name: threats[i].name, value,
          itemStyle: {
            color: color("type-" + i), borderRadius: 2,
            opacity: selected === -1 || selected === i ? 1 : 0.24,
          },
        })),
      }],
    })} />;
}

export function GroupBars({ values, selected, onSelect }) {
  return <Chart label="Event counts by endpoint group" className={styles.bars} onSelect={onSelect}
    options={color => ({
      grid: { top: 0, bottom: 0, left: 90, right: 48 },
      tooltip: { formatter: "{b} · {c}" },
      xAxis: { type: "value", show: false, max: Math.max(1, ...values) },
      yAxis: {
        type: "category", inverse: true, data: groups.map(g => g.name),
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { align: "left", margin: 90, color: color("ink"), fontSize: 13 },
      },
      series: [{
        type: "bar", barWidth: 12, showBackground: true,
        backgroundStyle: { color: color("track"), borderRadius: 4 },
        label: { show: true, position: "right", distance: 8, color: color("ink"),
          formatter: ({ value }) => value.toLocaleString("en-US") },
        data: values.map((value, i) => ({
          value, name: groups[i].name,
          itemStyle: { color: color("series-0"), borderRadius: 4,
            opacity: selected === -1 || selected === i ? 1 : 0.26 },
        })),
      }],
    })} />;
}
