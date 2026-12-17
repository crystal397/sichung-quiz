// 실행: node test.mjs
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const src = html.match(/\/\/ <logic>([\s\S]*?)\/\/ <\/logic>/)[1];
const { LESSONS, LOVES, randInt, pickFromBag } = new Function(src + "; return { LESSONS, LOVES, randInt, pickFromBag };")();

// 문장 수와 중복
assert.equal(LESSONS.length, 13);
assert.equal(LOVES.length, 9);
assert.equal(new Set(LESSONS).size, 13);
assert.equal(new Set(LOVES.map((v) => v.text)).size, 9);
for (const t of [...LESSONS, ...LOVES.flatMap((v) => [v.text, v.guide])]) assert.ok(t && t === t.trim() && !/ {2}/.test(t), t);

// 한 바퀴 안에서는 중복 없이 모두 나오고, 바퀴가 바뀔 때도 같은 문장이 연달아 나오지 않음
for (const size of [13, 9]) {
  for (let trial = 0; trial < 500; trial++) {
    let bag = null, last;
    for (let round = 0; round < 3; round++) {
      const seen = new Set();
      for (let i = 0; i < size; i++) {
        const r = pickFromBag(bag, size, last);
        assert.notEqual(r.index, last);
        seen.add(r.index); bag = r.bag; last = r.index;
      }
      assert.equal(seen.size, size);
    }
  }
}

// 저장값이 깨져 있어도 정상 번호만 뽑음
for (const bad of ["x", [99, -1, "a"], {}, undefined]) {
  const r = pickFromBag(bad, 9, null);
  assert.ok(r.index >= 0 && r.index < 9 && r.bag.length === 8);
}

// 첫 문제는 모든 문장이 고르게 나옴
const hit = Array(13).fill(0);
for (let i = 0; i < 26000; i++) hit[pickFromBag(null, 13).index]++;
assert.ok(hit.every((n) => n > 1700 && n < 2300), hit.join());
assert.ok(Array.from({ length: 1000 }, () => randInt(5)).every((n) => n >= 0 && n < 5));
console.log("모든 테스트 통과");
