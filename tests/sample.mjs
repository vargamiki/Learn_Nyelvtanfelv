// Mintafeladatok a terminálra: node tests/sample.mjs [típus] [mag]   (pl. node tests/sample.mjs F8 3)
import { TYPES, makeTask } from "../js/pack/types/index.js";
import { makeRng, plain } from "../js/pack/util.js";
import { correctText } from "../js/pack/check.js";
const only = process.argv[2], shift = +process.argv[3] || 0;
for (const T of TYPES) { if (only && T.id !== only) continue; for (const S of T.subs) for (let lvl = 1; lvl <= 3; lvl++) {
  if ((S.minLvl || 1) > lvl || (S.maxLvl || 3) < lvl) continue;
  const t = makeTask(T, S.id, lvl, makeRng(lvl * 31 + S.id.length * 7 + shift));
  const grid = [...(t.viz || "").matchAll(/<tr>(.*?)<\/tr>/g)].map(m => "   " + plain(m[1])).join("\n");
  console.log(`--- ${T.id}.${S.id} L${lvl}\nQ: ${plain(t.q)}${grid ? "\n" + grid : ""}\nA: ${correctText(t.ans)}${t.ans.options ? "  opts=" + t.ans.options.join("/") : ""}\nH: ${plain(t.hint)}\nS: ${t.steps.map(plain).join(" ¦ ")}`);
}}
