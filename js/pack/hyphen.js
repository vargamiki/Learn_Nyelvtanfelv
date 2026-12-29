// ===== Magyar elválasztás: szabályalapú elválasztó és a szavak szabálycímkéi (F5) =====
// A szavak a kulcs szerinti elválasztásukkal vannak tárolva („vas=ú-ton”: a „-” szótaghatár, az „=” összetett szó szóhatára).
// A szabályalapú elválasztó (hyphenate) az egyszerű szavakat önállóan is helyesen választja el; a tesztek ezzel ellenőrzik a kulcsot.
// Az összetett szóknál a szóhatár nem szabályból jön, ezért azt a kulcs jelöli.
// DOM nélkül, Node-ban is fut.

export const VOWELS = new Set([..."aáeéiíoóöőuúüű"]);
const DIGRAPHS = ["dzs", "cs", "dz", "gy", "ly", "ny", "sz", "ty", "zs"];
// kettőzött kettős betű rövidített írása: ssz = sz + sz, ccs = cs + cs, …
const DOUBLED = ["ddzs", "ddz", "ccs", "ggy", "lly", "nny", "ssz", "tty", "zzs"];

// Betűjelekre bontás. Ha expand igaz, a kettőzött kettős betűt két jelre bontja (ssz → sz, sz); a kulcs szótagjaiban ez már ki van írva.
export function tokenize(word, expand = false) {
  const w = String(word).toLowerCase(), out = [];
  for (let i = 0; i < w.length;) {
    const dbl = expand && DOUBLED.find(d => w.startsWith(d, i));
    if (dbl) { const dg = dbl.slice(1); out.push(dg, dg); i += dbl.length; continue; }
    const dg = DIGRAPHS.find(d => w.startsWith(d, i));
    if (dg) { out.push(dg); i += dg.length; } else { out.push(w[i]); i++; }
  }
  return out;
}
export const isVowel = tok => VOWELS.has(tok);

// Szabályalapú elválasztás (összetett szavak szóhatára nélkül): visszaadja a szótagok listáját.
export function hyphenate(word) {
  const t = tokenize(word, true), vs = t.map((x, i) => isVowel(x) ? i : -1).filter(i => i >= 0), cuts = [];
  for (let k = 1; k < vs.length; k++) {
    const a = vs[k - 1], b = vs[k], n = b - a - 1;
    cuts.push(n === 0 ? b : n === 1 ? a + 1 : n === 2 ? a + 2 : b - 1); // egy mássalhangzó: átkerül; kettő: közéjük; három: az utolsó kerül át
  }
  const parts = []; let from = 0;
  for (const c of [...cuts, t.length]) { parts.push(t.slice(from, c).join("")); from = c; }
  return parts;
}

// A kulcs („vas=ú-ton”) feldolgozása: szótagok, és melyik szótaghatár összetett szó szóhatára
export function parseKey(key) {
  const syl = [], comp = []; let cur = "";
  for (const ch of key) {
    if (ch === "-" || ch === "=") { syl.push(cur); comp.push(ch === "="); cur = ""; } else cur += ch;
  }
  syl.push(cur);
  return { syl, comp };
}

// A szó leírt alakja: a szótagok egybeírva; a kettőzött kettős betűt a leírásban rövidítjük (sz + sz → ssz)
export function spell(syl) {
  let s = syl[0];
  for (let i = 1; i < syl.length; i++) {
    const L = tokenize(syl[i - 1]), a = L[L.length - 1], b = tokenize(syl[i])[0];
    const doubled = a && a === b && a.length > 1 && !isVowel(a);
    s = (doubled ? s.slice(0, s.length - (a.length - 1)) : s) + syl[i];
  }
  return s;
}

// Szótaghatár típusa: comp (összetett szó), hiat (két magánhangzó), egy (egy mássalhangzó), dig (egy kettős betű),
// ket (két különböző mássalhangzó), harom (három mássalhangzó), dup (kettőzött betű), dupdig (kettőzött kettős betű)
export function boundaryTypes(syl, comp) {
  const types = [];
  for (let i = 1; i < syl.length; i++) {
    const L = tokenize(syl[i - 1]), R = tokenize(syl[i]);
    let lv = L.length; while (lv > 0 && !isVowel(L[lv - 1])) lv--;
    const tail = L.slice(lv), head = R.slice(0, Math.max(0, R.findIndex(isVowel)));
    const cl = [...tail, ...head];
    if (comp[i - 1]) types.push("comp");
    else if (!cl.length) types.push("hiat");
    else if (cl.length === 1) types.push(cl[0].length > 1 ? "dig" : "egy");
    else if (cl.length === 2) types.push(cl[0] === cl[1] ? (cl[0].length > 1 ? "dupdig" : "dup") : "ket");
    else types.push("harom");
  }
  return types;
}

// Egy szó teljes leírása a kulcsból
export function entry(key) {
  const { syl, comp } = parseKey(key), bt = boundaryTypes(syl, comp);
  const types = new Set(syl.length === 1 ? ["mono"] : bt);
  return { key, word: spell(syl), syl, comp, bt, types, hy: syl.join("-"), compound: comp.some(Boolean) };
}

// A feladatsor „szabálycsaládja” (melyik szó nem illik a többi közé): mindegyik a szó tulajdonsága
export const FAMILY = {
  mono: e => e.syl.length === 1,
  dup: e => e.types.has("dup") || e.types.has("dupdig"),
  ket: e => e.types.has("ket"),
  harom: e => e.types.has("harom"),
  hiat: e => e.types.has("hiat"),
  comp: e => e.types.has("comp"),
  egy: e => e.bt.length > 0 && e.bt.every(t => t === "egy" || t === "dig"),
};

// Melyik szót emeli ki a tulajdonság egyedül a sorból? (a tulajdonságot vagy csak az egyik szó teljesíti, vagy csak az egyik nem)
export function isolated(entries, P) {
  const has = entries.map(e => P(e)), n = has.filter(Boolean).length;
  if (entries.length < 3) return -1;
  if (n === 1) return has.indexOf(true);
  if (n === entries.length - 1) return has.indexOf(false);
  return -1;
}

// Hibás elválasztások a kulcshoz (a gyerekek tipikus hibái): határ eltolása, határ kihagyása, kettőzött kettős betű rossz szétszedése
export function wrongSplits(e) {
  const toks = e.syl.flatMap(s => tokenize(s)), cuts = []; let pos = 0;
  e.syl.slice(0, -1).forEach(s => { pos += tokenize(s).length; cuts.push(pos); });
  const hasV = (a, b) => toks.slice(a, b).some(isVowel);
  const render = cs => { const parts = []; let f = 0; for (const c of [...cs, toks.length]) { parts.push(toks.slice(f, c).join("")); f = c; } return parts; };
  const ok = cs => { const all = [0, ...cs, toks.length]; return all.every((c, i) => i === 0 || (c > all[i - 1] && hasV(all[i - 1], c))); };
  const out = new Map(); // szöveg → fajta
  const add = (cs, kind) => { if (!ok(cs)) return; const s = render(cs).join("-"); if (s !== e.hy && !out.has(s)) out.set(s, kind); };
  cuts.forEach((c, i) => {
    add(cuts.map((x, j) => j === i ? c - 1 : x), "shift");
    add(cuts.map((x, j) => j === i ? c + 1 : x), "shift");
    add(cuts.filter((_, j) => j !== i), "merge");
  });
  // kettőzött kettős betű: „ves-sző” (a leírt alak szerint vágva) a helyes „vesz-sző” helyett
  e.syl.forEach((s, i) => {
    if (i === 0) return;
    const L = tokenize(e.syl[i - 1]), R = tokenize(s), a = L[L.length - 1];
    if (!(a && a === R[0] && a.length > 1)) return;
    const left = e.syl[i - 1].slice(0, e.syl[i - 1].length - (a.length - 1));
    const parts = e.syl.map((x, j) => j === i - 1 ? left : x);
    const t = parts.join("-");
    if (t !== e.hy && !out.has(t)) out.set(t, "contract");
  });
  return out;
}

// Szabálymagyarázatok (saját megfogalmazás) és két-két példa
export const RULES = {
  mono: { text: "Az egyszótagú szót nem lehet elválasztani.", ex: ["kéz", "ház"] },
  egy: { text: "Ha két magánhangzó között egy mássalhangzó van, az a következő szótagba kerül.", ex: ["ha-ló", "ka-pu"] },
  dig: { text: "A kettős betűk (cs, dz, dzs, gy, ly, ny, sz, ty, zs) egy mássalhangzónak számítanak, és nem szakítjuk szét őket.", ex: ["ko-csi", "ba-nya"] },
  ket: { text: "Ha két különböző mássalhangzó van két magánhangzó között, a szótaghatár közéjük esik.", ex: ["kar-ma", "tor-na", "pok-róc"] },
  harom: { text: "Ha három mássalhangzó van két magánhangzó között, az első kettő a szótagban marad, az utolsó átkerül a következő szótagba.", ex: ["kert-ben", "hold-ban"] },
  dup: { text: "A kettőzött mássalhangzót szétválasztjuk: az egyik fele az első, a másik a második szótagba kerül.", ex: ["kan-na", "mel-lett"] },
  dupdig: { text: "A kettőzött kettős betűt (ssz, ccs, tty, lly, nny, ggy, zzs) elválasztáskor kiírjuk mindkét részében: az „ssz” így lesz „sz-sz”.", ex: ["kosz-szal", "hosz-szú"] },
  hiat: { text: "Ha két magánhangzó követi egymást, közéjük is szótaghatár kerül.", ex: ["le-ány", "di-ó"] },
  comp: { text: "Összetett szónál a szóhatáron választunk el, akkor is, ha a szabály máshova tenné a határt.", ex: ["kéz-fej", "hét-fő"] },
};
export const RULE_NAME = {
  mono: "egyszótagú szó", egy: "egy mássalhangzó a két magánhangzó között", dig: "kettős betű a két magánhangzó között",
  ket: "két különböző mássalhangzó a két magánhangzó között", harom: "három mássalhangzó a két magánhangzó között",
  dup: "kettőzött mássalhangzó", dupdig: "kettőzött kettős betű (ssz, ccs, tty …)", hiat: "két magánhangzó egymás mellett", comp: "összetett szó",
};
