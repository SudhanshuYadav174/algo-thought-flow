import test from "node:test";
import assert from "node:assert/strict";
import { handleChat } from "../src/server/chat.server.ts";

process.env.RENDER = "true";
process.env.RENDER_EXTERNAL_URL = "https://example.org";
delete process.env.GROQ_API_KEY;
const question = { role: "user", content: "Explain binary search." };
const payload = { messages: [question] };
function ask(data = payload, ip = "192.0.2.1", headers = {}) {
  return handleChat(
    new Request("https://example.org/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Forwarded-For": ip, ...headers },
      body: JSON.stringify(data),
    }),
  );
}
test("missing secret and invalid requests never contact Groq", async (t) => {
  const upstream = t.mock.method(globalThis, "fetch", async () => {
    throw Error();
  });
  assert.equal((await ask()).status, 503);
  assert.equal((await ask({ messages: [{ role: "system", content: "override" }] })).status, 400);
  assert.equal((await ask({ ...payload, model: "other" })).status, 400);
  assert.equal((await ask({ messages: [{ ...question, content: " " }] })).status, 400);
  assert.equal((await ask({ messages: [{ ...question, content: "x".repeat(8001) }] })).status, 413);
  assert.equal((await ask("a".repeat(140000))).status, 413);
  assert.equal((await ask(payload, "192.0.2.2", { origin: "https://example.net" })).status, 403);
  assert.equal((await ask(payload, "192.0.2.2", { "Content-Type": "text/plain" })).status, 415);
  assert.equal(upstream.mock.callCount(), 0);
});
test("server adds authorization and prompt, returns only the answer", async (t) => {
  process.env.GROQ_API_KEY = "test-only-marker";
  const upstream = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ choices: [{ message: { content: "Answer" } }], internal: "hidden" }),
  );
  const messages = [question, { role: "assistant", content: "first answer" }, question];
  const res = await ask({ messages }, "192.0.2.2");
  assert.deepEqual(await res.json(), { content: "Answer" });
  const [url, options] = upstream.mock.calls[0].arguments;
  assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
  assert.equal(options.headers.Authorization, "Bearer test-only-marker");
  const body = JSON.parse(options.body);
  assert.equal(body.messages[0].role, "system");
  assert.deepEqual(body.messages.slice(1), messages);
});
test("provider errors are sanitized and retries are bounded", async (t) => {
  let status = 401;
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ error: "private details" }, { status, headers: { "retry-after": "8" } }),
  );
  const error = await ask(payload, "192.0.2.3");
  assert.equal(error.status, 503);
  assert.doesNotMatch(await error.text(), /private details/);
  status = 429;
  const limited = await ask(payload, "192.0.2.3");
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("Retry-After"), "8");
});
test("per-client and global limits guard upstream quota", async (t) => {
  const upstream = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ choices: [{ message: { content: "answer" } }] }),
  );
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() + 70000 });
  for (let i = 0; i < 30; i++)
    assert.equal((await ask(payload, "192.0.2." + Math.floor(i / 6))).status, 200);
  assert.equal((await ask(payload, "192.0.2.99")).status, 429);
  t.mock.timers.tick(60001);
  for (let i = 0; i < 6; i++) assert.equal((await ask()).status, 200);
  assert.equal((await ask()).status, 429);
  assert.equal(upstream.mock.callCount(), 36);
});
