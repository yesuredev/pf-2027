import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import { parseEnv } from "node:util";
import { sendContact } from "./functions/contact.js";

export default function contactDev() {
  return {
    name: "contact-dev",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/api/contact", async (req, res) => {
        const origin = req.headers.origin;
        if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin) ||
            origin !== "http://" + req.headers.host || req.method !== "POST" ||
            req.headers["content-type"] !== "application/json") {
          return res.writeHead(403).end();
        }
        const chunks = [];
        let size = 0;
        try {
          for await (const chunk of req) {
            size += chunk.length;
            if (size > 15 * 1024 * 1024) return res.writeHead(413).end();
            chunks.push(chunk);
          }
          const body = JSON.parse(Buffer.concat(chunks).toString());
          const secret = await readFile(new URL("./functions/.secret.local", import.meta.url), "utf8");
          const status = await sendContact(body, {
            apiKey: parseEnv(secret).RESEND_API_KEY,
            from: "Portfolio <onboarding@resend.dev>",
            reserve: () => true,
          });
          res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify({ sent: status === 200 }));
        } catch (error) {
          res.writeHead(error instanceof SyntaxError ? 400 : 503).end();
        }
      });
    },
  };
}
