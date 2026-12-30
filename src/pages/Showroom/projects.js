import eppThumbnail from "../../assets/images/showroom/epp-v2.jpg";
import ringThumbnail from "../../assets/images/showroom/ring-v2.jpg";
import s25EdgeThumbnail from "../../assets/images/showroom/s25-edge-v2.jpg";
import saeropharmThumbnail from "../../assets/images/showroom/saeropharm.jpg";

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
    figmaUrl: "https://www.figma.com/design/mLPwzjaY0fciv7wJqodGqt/Galaxy-Z-Fold7?node-id=0-1&t=aZOTRB3JihlysBQU-1",
  },
  {
    ...galaxy,
    slug: "s25-edge",
    thumbnail: s25EdgeThumbnail,
    title: "Galaxy S25 edge",
    contribution: "60%",
    figmaUrl: "https://www.figma.com/design/MVMhTi67UhpOt3GBkXjEyJ/Galaxy-S25-edge?node-id=0-1&t=U8sB3kB9tZZBfmiI-1",
  },
  {
    ...galaxy,
    slug: "ring",
    thumbnail: ringThumbnail,
    title: "Galaxy Ring",
    contribution: "80%",
    date: "2024",
    figmaUrl: "https://www.figma.com/design/mzjl9T4Oe8YqjD9Vld51Ks/Galaxy-Ring?node-id=0-1&t=9NvsbkBlyKdTZVbm-1",
  },
  {
    slug: "saeropharm",
    videoName: "saeropharm-square",
    playbackRate: 2,
    thumbnail: saeropharmThumbnail,
    label: "Saero pharm",
    title: "ildong",
    subtitle: "Saeropharm",
    caption: "Saeropharm.com maintenance",
    year: "2026",
    figmaUrl: "https://www.figma.com/design/XI8ZFzeOBUMBDBM2YecEEf/ildong?node-id=73-5955&sublayer-id=I73-5955%3B73-5929&t=Vh6sX3V5CY1vUC0C-1",
  },
  {
    ...ahnlab,
    slug: "epp",
    thumbnail: eppThumbnail,
    label: "Ahnlab EPP | CPP",
    subtitle: "Endpoint PLUS",
    caption: "Ahnlab EPP/CPP maintenance",
    node: "20480-99640",
  },
  {
    ...ahnlab,
    slug: "ahnlab",
    videoName: "ahnlab-scroll-v3",
    playbackRate: 2,
    label: "Ahnlab.com",
    subtitle: ".com",
    caption: "Ahnlab.com renewal /maintenance",
    figmaUrl: "https://www.figma.com/design/qWSNXCMp47SBIlRcMAOWxq/Ahnlab.com?node-id=0-1&t=Z5xoGwNsOAQPPiHG-1",
  },
];
