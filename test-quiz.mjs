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
const ANSWERS = ['Die Preise steigen, und das Geld ist weniger wert.', '11. Januar 1923', '201 Milliarden Mark', '4,2 Billionen Mark', 'Unter anderem, um die Löhne der streikenden Beschäftigten im Ruhrgebiet zu bezahlen.', 'Menschen mit Schulden oder Sachwerten (Land, Häuser) und der Staat', 'Sparerinnen und Sparer, Rentnerinnen und Rentner sowie Arbeiterinnen und Arbeiter', 'Die Rentenmark, 15. November 1923', 'Eine Billion', '15,4 Pfennige'];
Q.forEach((x, i) => assert.equal(x.o[x.a], ANSWERS[i], `Q${i + 1}: wrong correct answer`));
console.log('quiz ok');
