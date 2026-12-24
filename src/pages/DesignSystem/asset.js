const images = import.meta.glob([
  "../../assets/images/design-system/*",
  "!../../assets/images/design-system/highway.png",
], {
  eager: true,
  import: "default",
});

export default function asset(file) {
  return images[`../../assets/images/design-system/${file}`];
}
