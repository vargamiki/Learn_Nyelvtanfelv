// ===== A Betűsziget paraméterei a közös vázhoz =====
// Ezt cseréli le egy másik játék (pl. Massalhangzok, német gyakorló): téma, szavak, alapértékek, Firebase.
import { PACK } from "../pack/index.js";
import { settingsDefs } from "../shell/settings-defs.js";
import { FIREBASE_CONFIG } from "./firebase-config.js";
import * as ranks from "./ranks.js";
import * as catalog from "./cosmetics-catalog.js";
import * as events from "./events.js";
import * as gifts from "./gifts.js";
import { migrateFamily, migrateUser, newId } from "./migrate.js";

export const GAME = {
  id: "betusziget",
  title: "Betűsziget",
  settingsTitle: "⚙️ Szülői beállítások",
  storeKey: "betusziget_v1", simKey: "betusziget_sim", serviceWorker: "sw.js",
  firebase: FIREBASE_CONFIG,      // közös learn-projekt (FIREBASE.md)
  cloudApp: "nyelvtanfelv",       // a játék saját ága a felhőben: families/{család}/apps/nyelvtanfelv – ne változtasd meg
  // téma és szavak
  logo: "🏝️", mascot: "🧑‍🚀",
  pointsIcon: "🐚", pointsName: "kagyló",
  topicWord: { one: "sziget", many: "szigetek", acc: "szigetre", tab: "🗺️ Szigetek" },
  homeWord: "térkép",
  praise: ["Szuper! 🏝️", "Telitalálat! ⭐", "Pontos kikötés! ⚓", "Csillagos ötös! 🌟", "Így kell ezt! 💪", "Hibátlan! 🎯"],
  texts: {
    welcome: "Üdv a Betűszigeten! 🏝️", pickAvatar: "Hogy hívnak? Válassz egy kalandort is!",
    unlockHint: "🎁 Gyakorlással újabb avatarokat, hátteret és hajót nyithatsz ki!", go: "Indulás! 🏝️",
    helloTodo: "Indulhat a mai küldetés?", helloDone: "A mai küldetés kész – szabadon fedezhetsz fel még szigeteket! 🌟",
    start: "🏝️ Indítás", cont: "🏝️ Folytatás", again: "🏝️ Még egy kör", mission: "🏝️ Napi küldetés", plus: "🏝️ Plusz kör",
    explainTitle: "Nézzük meg együtt! 🧑‍🚀", sideIcon: "🧑‍🚀", helpTitle: "❓ Mi vár a szigeteken?",
    homeTip: "✏️ Tipp: a felvételin tollal dolgozol, és a külalak is számít – írj szépen, a hibásat húzd át!", playTip: "✏️ Olvasd el kétszer a feladatot!",
  },
  legendLine: "Te vagy a Betűsziget legendája! 🌟",
  defaults: { goalTasks: 10, goalMin: 15, bigGoal: 30, freeTasks: 5 },
  speechLang: "hu-HU",
  // a játék saját tartalmai, amelyeket a váz megjelenít
  ranks, catalog, events, gifts,
  migrate: { family: migrateFamily, user: migrateUser, newId },
};

// A beállítások leírása (a váz rajzolja ki a ⚙️ ablakban)
export const SETTINGS = settingsDefs(GAME, PACK);
// Témák a Fejlődés fülhöz
export const TOPICS = () => PACK.topics.map(t => ({ id: t.id, label: t.name, icon: t.icon, name: t.place }));
