// Run: node test-quiz.mjs
import { createRequire } from 'module';
import assert from 'assert';
const Q = createRequire(import.meta.url)('./quiz-data.js');
assert.equal(Q.length, 10, 'expected 10 questions');
Q.forEach((x, i) => {
  assert.ok(x.q && x.e, `Q${i + 1}: missing text or explanation`);
  assert.ok(x.o.length >= 3, `Q${i + 1}: needs 3+ options`);
  assert.ok(Number.isInteger(x.a) && x.a >= 0 && x.a < x.o.length, `Q${i + 1}: correct index out of range`);
  assert.equal(new Set(x.o).size, x.o.length, `Q${i + 1}: duplicate options`);
});
console.log('quiz ok');
