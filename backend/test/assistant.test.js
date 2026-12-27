import test from "node:test";
import assert from "node:assert/strict";
import { askPortfolio, parseQuestion } from "../assistant.js";
import { initial, publish } from "../content.js";
import snapshot from "../snapshot.json" with { type: "json" };

test("questions are bounded and cannot replace the portfolio or choose a model", () => {
  for (const bad of [
    null,
    {},
    { question: " " },
    { question: "a".repeat(501) },
    { question: "Hi", previous: [{}] },
    { question: "Hi", previous: Array(4).fill("Hi") },
  ])
    assert.equal(parseQuestion(bad), null);
  assert.deepEqual(
    parseQuestion({ question: " Hello ", model: "other", portfolio: {} }),
    { question: "Hello", previous: [] },
  );
});

test("provider gets published experience but no hidden projects or server credentials in its prompt", async () => {
  process.env.OPENROUTER_API_KEY = "test-credential";
  const data = publish(
    { ...initial, projects: { [snapshot.repos[0].id]: { hidden: true } } },
    snapshot,
  );
  const question = { question: "What experience does he have?", previous: [] };
  const reply = await askPortfolio(data, question, async (url, options) => {
    assert.equal(url, "https://openrouter.ai/api/v1/chat/completions");
    assert.equal(options.headers.Authorization, "Bearer test-credential");
    assert(!options.body.includes("test-credential"));
    const { portfolio } = JSON.parse(
      JSON.parse(options.body).messages[1].content,
    );
    assert.deepEqual(portfolio.experience, initial.experience);
    assert(!portfolio.projects.some((p) => p.name === snapshot.repos[0].name));
    return Response.json({ choices: [{ message: { content: "ApnoAI" } }] });
  });
  assert.equal(reply, "ApnoAI");
  assert.equal(
    await askPortfolio(
      data,
      question,
      async () => new Response(null, { status: 429 }),
    ),
    null,
  );
  data.profile.assistant = false;
  assert.equal(await askPortfolio(data, question, () => assert.fail()), null);
});
