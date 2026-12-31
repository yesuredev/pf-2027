// Shared with the Vite form. Keep credentials and server-only settings out of this file.
export const services = [
  ["Web Design", "UI/UX", "Web Animation", "Application Design"],
  ["Site from scratch", "HTML/CSS coding", "Front-end Development"],
  ["Other"],
];
export const budgets = ["5-10", "10-50", "50-100", "100-500", "500-1K", "1K+"];
export const maxFiles = 5;
export const maxBytes = 10 * 1024 * 1024;
export const maxName = 100;
export const maxProject = 10000;
export const accept = ".pdf,.jpg,.jpeg,.png,.webp";

export function validFilename(name) {
  return typeof name === "string" && name.length <= 180 &&
    !/[\\/\p{Cc}\p{Cf}]/u.test(name) && accept.split(",").some(ext => name.toLowerCase().endsWith(ext));
}
