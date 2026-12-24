const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('data.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('app.js', 'utf8'), ctx);
const { questions, results } = ctx.window.SWTI_DATA;
const { evaluate, auxFor } = ctx.window.SWTI_ENGINE;
assert.equal(questions.length,14);
assert.equal(results.length,16);
const types = ['Se','Si','Ne','Ni','Te','Ti','Fe','Fi'];
for (const type of types) assert.equal(questions.filter(q => q.options.some(o => o.function === type)).length,7);
for (const r of results) {
  assert.equal(auxFor(r.dominant,r.auxiliary),r.auxiliary);
  assert.ok(r.name && r.story);
}
assert.throws(() => evaluate(Array(14).fill(null)));
let seed = 1973;
const seen = new Set();
let mixed = 0;
for(let n=0;n<50000;n++) {
  const answers=questions.map(() => { seed = (Math.imul(seed,1664525)+1013904223) >>> 0; return 'ABCD'[(seed >>> 16)%4]; });
  const outcome=evaluate(answers);
  assert.ok(outcome.rows.length >= 1 && outcome.rows.length <= 2);
  assert.equal(Object.values(outcome.stats).reduce((a,b)=>a+b.score,0),14);
  outcome.rows.forEach(r => seen.add(r.name));
  if(outcome.rows.length > 1) mixed++;
  assert.equal(JSON.stringify(evaluate(answers)), JSON.stringify(outcome));
}
assert.equal(seen.size,12,`Only reached ${seen.size} personas`);
console.log(`Passed: 14 questions, 16 mappings, ${seen.size} result names, 50,000 answer sets; ${mixed} unresolved two-persona cases`);
