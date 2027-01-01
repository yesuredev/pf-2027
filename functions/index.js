import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { defineSecret, defineString } from "firebase-functions/params";
import { onRequest } from "firebase-functions/v2/https";
import { sendContact } from "./contact.js";

initializeApp();
const key = defineSecret("RESEND_API_KEY");
const sender = defineString("CONTACT_FROM", { default: "Portfolio <onboarding@resend.dev>" });
const origin = "https://yesuredev.github.io";

// Keep only a rolling count of recent requests, never the form data.
async function reserve() {
  const db = getFirestore();
  const ref = db.doc("contactLimits/submissions");
  return db.runTransaction(async tx => {
    const snapshot = await tx.get(ref);
    const now = Date.now();
    const times = (snapshot.get("times") ?? []).filter(time => time > now - 60000);
    if (times.length >= 10) return false;
    tx.set(ref, { times: [...times, now] });
    return true;
  });
}

export const contact = onRequest({
  region: "asia-northeast3", cors: [origin], secrets: [key],
  maxInstances: 2, concurrency: 2, memory: "512MiB", timeoutSeconds: 30,
}, async (req, res) => {
  if (req.method !== "POST") return res.sendStatus(405);
  if (req.get("origin") !== origin) return res.sendStatus(403);
  if (!req.is("application/json")) return res.sendStatus(415);
  if (req.rawBody.length > 15 * 1024 * 1024) return res.sendStatus(413);
  try {
    const status = await sendContact(req.body, { apiKey: key.value(), from: sender.value(), reserve });
    res.status(status).json({ sent: status === 200 });
  } catch {
    res.sendStatus(503);
  }
});
