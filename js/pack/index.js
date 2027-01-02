// ===== Betűsziget csomag: a 4. osztályos magyar nyelvi felvételi feladatai a közös vázhoz =====
// A váz (js/shell) csak ezen az objektumon keresztül éri el a feladatokat (szerződés: Learn_keret/docs/tananyagcsatlakozo.md).
import { TYPES, COMING, typeById, hasSub, makeTask as makeRaw } from "./types/index.js";
import { checkAnswer, answerText, correctText } from "./check.js";
import { plain } from "./util.js";
import { helpSteps } from "./helpmask.js";
import { ISLAND_INFO } from "./island-info.js";
import { renderAnswer } from "./answer-ui.js";
import { typeState, typeLvl, subKey, subAcc, subColor, pickSub, planMission, recordProgress, starsTotal, PACK_BADGES, reviewNote, reviewCount, planReview } from "./progress.js";
import { makeRng } from "../core/rng.js";
import { el, escHtml } from "../core/dom.js";

const speechText = html => plain(String(html).replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<table[\s\S]*?<\/table>/g, " "));

export const PACK = {
  contractVersion: 1,
  version: "0.1.0",
  id: "nyelvtanfelv",
  stepHelp: true, // ❓ / F1 feladat közben: a levezetés következő lépése (a végeredményt soha)
  // a kezdőlap témakártyái (itt: szigetek)
  topics: TYPES.map(T => ({ id: T.id, name: T.name, icon: T.island.emoji, color: T.island.color, place: T.island.name })),
  coming: COMING.map(c => ({ icon: c.emoji, place: c.name })),
  levels: { count: 3, mode: "auto" },

  // ---- a gyerek csomag-saját adatai ----
  newUser: () => ({ types: {}, subs: {} }),
  normUser(u) {
    const arr = x => Array.isArray(x) ? x : Object.values(x || {});
    u.types = u.types || {}; u.subs = u.subs || {};
    Object.values(u.subs).forEach(s => { s.last = arr(s.last); });
    u.review = arr(u.review);
    return u;
  },

  // ---- haladás egy témában (kártya, Gyűjtemény) ----
  status(u, id) {
    const ts = typeState(u, id), lvl = typeLvl(u, id);
    return { stars: ts.stars, level: lvl, label: ts.stars >= 3 ? "Mester! 👑" : `${lvl}. szint · még ${3 - ts.run} jó válasz a csillagig` };
  },
  levelOf: (u, id) => typeLvl(u, id),

  // ---- feladatok ----
  plan: (u, n, rng, allowed) => planMission(u, rng, n, allowed),
  makeTask(item, rng, u) {
    const T = typeById(item.topic), level = item.level || typeLvl(u, T.id);
    const sub = hasSub(T.id, item.sub) ? item.sub : pickSub(u, T, level, rng); // kivett altípus helyett másik jön
    // minden feladat saját magból (seed) generálódik – így egy elrontott feladat az ismétlő körben pontosan ugyanígy jön újra
    const seed = item.seed != null ? item.seed : (Math.floor(rng.next() * 2147483646) + 1);
    const t = makeRaw(T, sub, level, makeRng(seed)), S = T.subs.find(s => s.id === sub);
    const A = t.ans;
    return {
      topic: T.id, sub, level, seed, raw: t,
      // a helyes válasz a felület kimenetének alakjában (a keret tananyag-ellenőrzője ezzel próbálja ki a check-et)
      solution: A.value,
      meta: `${T.island.emoji} ${T.name} · ${S.name} · ${level}. szint`,
      q: t.q, viz: t.viz || "",
      render: (box, io) => renderAnswer(A, box, io),
      check(v) {
        const r = checkAnswer(A, v);
        const parts = r.parts, bad = parts ? parts.filter(p => !p).length : 0;
        const unit = A.kind === "grid" ? "szó" : "mező";
        const feedback = !r.ok && parts && parts.some(Boolean) ? `<p>${parts.filter(Boolean).length} ${unit} már jó, ${bad} még nem. Nézd meg újra a pirosat!</p>` : "";
        return { ok: r.ok, feedback };
      },
      hint: t.hint, steps: t.steps,
      helpSteps: helpSteps(t.steps, A, t.q + " " + (t.viz || ""), T.id + "." + sub, t.help), // a ❓ súgó: a végeredmény nélkül
      why: v => { try { return t.why ? t.why(v) : null; } catch { return null; } },
      answerText: v => answerText(A, v), correctText: correctText(A),
      speech: t.q, plainQ: speechText(t.q).slice(0, 220),
    };
  },
  // 🩹 Ismétlő kör: az elrontott feladatok pontosan ugyanúgy
  // 🌱 fejlődésjelzés: ugyanaz a feladat = ugyanaz a típus, altípus, szint és kezdőérték
  progressKey: t => `${t.topic}|${t.sub}|${t.level}|${t.seed}`,
  review: { unit: "elrontott feladat", count: reviewCount, plan: (u, n, rng, allowed) => planReview(u, n, rng, allowed) },
  record: (u, task, r) => {
    reviewNote(u, task, r);
    const star = recordProgress(u, task, r);
    if (!star) return null;
    const T = typeById(star.topic);
    return { confetti: true, text: `⭐ Új csillag: ${T.island.name}! ${star.stars < 3 ? "Mostantól nehezebb feladatok jönnek." : "Mester lettél! 👑"}` };
  },
  speechText,

  // ---- jelvények és jutalom-mérőszámok ----
  badges: PACK_BADGES,
  metrics: { stars: { label: "⭐ csillag", value: starsTotal } },

  // ---- súgó (F1) ----
  help(id) {
    const T = typeById(id), I = ISLAND_INFO[id] || {};
    return { title: `${T.island.emoji} ${T.island.name}`, subtitle: T.name, about: I.about || "", items: T.subs.map(s => s.name), example: I.example, tip: I.tip };
  },
  topicLabel: id => { const T = typeById(id); return T ? `${T.island.emoji} ${T.name}` : id; },
  subLabel: (id, sub) => { const T = typeById(id), s = T && T.subs.find(x => x.id === sub); return s ? s.name : sub; },

  // ---- ⚙️ Szigetek fül: altípusok állapota ----
  parentTopics(box, u) {
    const rows = TYPES.map(T => {
      const ts = typeState(u, T.id);
      const chips = T.subs.map(s => { const st = u.subs[subKey(T.id, s.id)], a = st ? subAcc(st) : null; return `<span class="sc ${subColor(u, T.id, s.id)}" title="${st ? `${st.n} feladat, az utolsó ${st.last.length}-ból ${Math.round((a || 0) * 100)}% jó` : "még nem próbálta"}">${escHtml(s.name)}${st ? ` · ${Math.round((a || 0) * 100)}%` : ""}</span>`; }).join("");
      return `<tr><td><b>${T.island.emoji} ${escHtml(T.name)}</b><br><span class="soft small">${"⭐".repeat(ts.stars) || "–"} · ${typeLvl(u, T.id)}. szint</span></td><td>${chips}</td></tr>`;
    }).join("");
    box.append(el("div", null, `<table class="tmap">${rows}</table><p class="legend"><span class="sc green">megy</span> <span class="sc yellow">bizonytalan</span> <span class="sc red">gyenge – érdemes együtt átnézni</span> <span class="sc grey">még nem próbálta</span><br>A százalék az utolsó (legfeljebb 10) feladat elsőre jó aránya.</p>`));
  },

  // ---- 🎒 Gyűjtemény: a csomag saját füle ----
  collectionTabs: [{
    id: "stars", icon: "⭐", label: "Csillagok", help: "Szigetenként a megszerzett csillagok.",
    render(box, { user: u }) {
      box.append(el("p", "soft small", `Összesen: <b>${starsTotal(u)} / ${TYPES.length * 3}</b> ⭐ – három jó válasz egymás után a sziget szintjén ad egy csillagot.`));
      const g = el("div", "starlist");
      TYPES.forEach(T => { const ts = typeState(u, T.id); g.append(el("div", "staritem", `<span class="si-ic">${T.island.emoji}</span><span class="si-n">${escHtml(T.island.name)}<br><span class="soft small">${escHtml(T.name)}</span></span><span class="si-s">${[1, 2, 3].map(i => `<span class="${ts.stars >= i ? "" : "off"}">⭐</span>`).join("")}</span>`)); });
      box.append(g);
    },
  }],
};
