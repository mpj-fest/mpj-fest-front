import test from "node:test";
import assert from "node:assert/strict";
import { defaultCommissions, defaultDraft } from "../src/features/halaqah/defaults.js";
import { answerError } from "../src/features/halaqah/validation.js";

test("initial Halaqah draft is editable but has stable unique IDs and six commission-gender targets", () => {
  const issues = defaultDraft.questions[1];
  assert.deepEqual(defaultCommissions.map((c) => c.key), ["organisasi", "tematik", "konten"]);
  assert.equal(new Set(defaultDraft.questions.map((q) => q.id)).size, defaultDraft.questions.length);
  assert.equal(new Set(issues.options.map((o) => o.id)).size, issues.options.length);
  assert.equal(issues.options.length, 10);
  assert.equal(issues.options.find((o) => o.id === "D1").exclusive, true);
  assert.equal(defaultDraft.questions[2].report_only, true);
});

test("participant answer validation rejects missing, excessive and exclusive combinations", () => {
  const question = defaultDraft.questions[1];
  assert.match(answerError(question, []), /lebih banyak/);
  assert.match(answerError(question, ["A1", "B1", "C1"]), /Maksimal/);
  assert.match(answerError(question, ["D1", "C1"]), /tidak dapat digabung/);
  assert.match(answerError(question, ["unknown"]), /tidak tersedia/);
  assert.equal(answerError(question, ["B1", "B3"]), null);
  assert.equal(answerError(defaultDraft.questions[2], ""), null);
});

test("pertanyaan kotak centang opsional boleh dikosongkan tapi tetap dibatasi saat diisi", () => {
  const opsional = { ...defaultDraft.questions[1], required: false, minimum: 1 };
  assert.equal(answerError(opsional, []), null);
  assert.equal(answerError(opsional, undefined), null);
  assert.match(answerError({ ...opsional, minimum: 2 }, ["B1"]), /lebih banyak/);
});
