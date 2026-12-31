import { Buffer } from "node:buffer";
import { budgets, services, maxFiles, maxBytes, maxName, maxProject, validFilename } from "./contactConfig.js";

const allowedServices = services.flat();
const signatures = {
  pdf: "255044462d",
  jpg: "ffd8ff",
  jpeg: "ffd8ff",
  png: "89504e470d0a1a0a",
  webp: "52494646",
};

function parseAttachments(files) {
  if (!Array.isArray(files) || files.length > maxFiles) return null;
  let total = 0;
  const attachments = [];
  for (const file of files) {
    const { filename, content } = file ?? {};
    if (!validFilename(filename) || typeof content !== "string" ||
        content.length > Math.ceil(maxBytes / 3) * 4) return null;
    const bytes = Buffer.from(content, "base64");
    total += bytes.length;
    if (total > maxBytes || bytes.toString("base64") !== content) return null;
    const extension = filename.split(".").pop().toLowerCase();
    const signature = signatures[extension];
    if (bytes.toString("hex", 0, signature.length / 2) !== signature) return null;
    if (extension === "webp" && bytes.toString("ascii", 8, 12) !== "WEBP") return null;
    // Never forward user-provided URLs or additional Resend fields.
    attachments.push({ filename, content });
  }
  return attachments;
}

export function buildMessage(body, from) {
  const { name, email, project, services: selected, budget, files } = body ?? {};
  if (typeof name !== "string" || !name.trim() || name.length > maxName || /\p{Cc}/u.test(name) ||
      typeof email !== "string" || email.length > 254 ||
      !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email) ||
      typeof project !== "string" || project.length > maxProject ||
      !Array.isArray(selected) || selected.length > allowedServices.length ||
      !selected.every(item => allowedServices.includes(item)) || !budgets.includes(budget)) return null;

  const attachments = parseAttachments(files);
  if (!attachments) return null;
  return {
    from,
    to: ["sheer@kakao.com"],
    reply_to: email,
    subject: `[Portfolio] Project request from ${name.trim()}`,
    text: [
      `Name: ${name.trim()}`,
      `Email: ${email}`,
      `I need: ${selected.join(", ") || "—"}`,
      `Budget (USD): ${budget}`,
      "",
      project.trim(),
    ].join("\n"),
    attachments,
  };
}

export async function sendContact(body, { from, apiKey, reserve, send = fetch }) {
  const message = buildMessage(body, from);
  if (!message || typeof body.requestId !== "string" ||
      !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(body.requestId)) return 400;
  if (!from || !apiKey) return 503;
  if (!await reserve()) return 429;

  const result = await send("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `portfolio/${body.requestId}`,
    },
    body: JSON.stringify(message),
    signal: AbortSignal.timeout(15000),
  });
  if (!result.ok) return result.status === 429 ? 429 : 502;
  const receipt = await result.json();
  return receipt?.id ? 200 : 502;
}
