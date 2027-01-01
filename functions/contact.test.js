import test from "node:test";
import assert from "node:assert/strict";
import { sendContact } from "./contact.js";

const body = {
  requestId: "a8a975d2-82ea-4934-8455-022282bdd8ae",
  name: "테스트", email: "visitor@example.org", project: "문의",
  services: ["Web Design", "UI/UX"], budget: "5-10", files: [],
};
const options = {
  apiKey: "test", from: "onboarding@resend.dev", reserve: () => true,
  send: () => assert.fail("Unexpected delivery"),
};

test("only send to the portfolio owner, with reply-to and inline file data", async () => {
  const file = { filename: "image.png", content: "iVBORw0KGgo=" };
  const status = await sendContact({ ...body, to: body.email, files: [{ ...file, path: "ignored" }] }, {
    ...options,
    send: async (_, request) => {
      const message = JSON.parse(request.body);
      assert.deepEqual(message.to, ["sheer@kakao.com"]);
      assert.equal(message.reply_to, body.email);
      assert.deepEqual(message.attachments, [file]);
      assert.equal(request.headers["Idempotency-Key"], "portfolio/" + body.requestId);
      return Response.json({ id: "test" });
    },
  });
  assert.equal(status, 200);
});

test("invalid inputs never reach Resend", async () => {
  for (const patch of [{ email: "bad" }, { name: "a\nb" }, { budget: "" },
    { files: [{ filename: "fake.pdf", content: "YWJj" }] }]) {
    assert.equal(await sendContact({ ...body, ...patch }, options), 400);
  }
});

test("rate limits and failed deliveries do not return success", async () => {
  assert.equal(await sendContact(body, { ...options, reserve: () => false }), 429);
  assert.equal(await sendContact(body, { ...options, send: () => Response.json({}) }), 502);
});
