const galaxy = {
  subtitle: "AI is Here",
  platform: "Web(mobile)",
  caption: "Samsung Galaxy Unpack",
};
const ahnlab = {
  role: "Responsive · Publishing · Front-end",
  year: "2022",
  title: "Ahnlab",
};

export default [
  {
    ...galaxy,
    slug: "fold7",
    title: "Galaxy Z Fold7",
    node: "20361-98819",
  },
  {
    ...galaxy,
    slug: "s25-edge",
    title: "Galaxy S25 edge",
    contribution: "60%",
    node: "20361-98987",
  },
  {
    ...galaxy,
    slug: "ring",
    title: "Galaxy Ring",
    contribution: "80%",
    date: "2024",
    node: "20374-3226",
  },
  {
    ...ahnlab,
    slug: "epp",
    label: "Ahnlab EPP | CPP",
    subtitle: "Endpoint PLUS",
    caption: "Ahnlab EPP/CPP maintenance",
    node: "20480-99640",
  },
  {
    ...ahnlab,
    slug: "ahnlab",
    label: "Ahnlab.com",
    subtitle: ".com",
    caption: "Ahnlab.com renewal /maintenance",
    node: "20374-3291",
  },
  {
    slug: "saeropharm",
    label: "Saero pharm",
    title: "ildong",
    subtitle: "Saeropharm",
    caption: "Saeropharm.com maintenance",
    year: "2026",
    node: "20480-99710",
  },
];
